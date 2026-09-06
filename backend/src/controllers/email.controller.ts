import { Request, Response } from 'express';
import { emailQueue } from '../config/bullmq';
import redis from '../config/redis';
import { indexEmail, searchEmails } from '../services/elasticsearch.service';
import { v4 as uuidv4 } from 'uuid';

export async function scheduleEmail(req: Request, res: Response) {
  try {
    const { to, subject, body, scheduledTime, sender } = req.body;

    if (!Array.isArray(to)) {
      return res.status(400).json({ error: 'Recipients "to" must be an array' });
    }

    const scheduledDate = new Date(scheduledTime);
    const delay = scheduledDate.getTime() - Date.now();

    const jobs = [];

    for (const recipient of to) {
      const emailId = uuidv4();

      // Add to BullMQ queue
      const job = await emailQueue.add('send-email',
        { senderEmail: sender, recipientEmail: recipient, subject, body },
        { delay: delay > 0 ? delay : 0 }
      );

      // Index in Elasticsearch (wrapped in try/catch as ES may be offline)
      try {
        await indexEmail({
          id: emailId,
          to: recipient,
          subject,
          body,
          status: 'scheduled',
          scheduledAt: scheduledTime,
        });
      } catch (esError) {
        console.warn(`Elasticsearch indexing failed for ${emailId}:`, esError);
      }

      jobs.push({ emailId, jobId: job.id });
    }

    return res.status(202).json({
      message: 'Emails scheduled successfully',
      jobs,
    });
  } catch (error: any) {
    console.error('Detailed schedule error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}

export async function getScheduledEmails(req: Request, res: Response) {
  try {
    const jobs = await emailQueue.getJobs(['delayed', 'waiting']);

    const scheduledEmails = jobs.map(job => {
      const scheduledTime = job.opts.delay
        ? new Date(job.timestamp + job.opts.delay).toISOString()
        : new Date(job.timestamp).toISOString();

      return {
        id: job.id,
        to: job.data.recipientEmail,
        subject: job.data.subject,
        scheduledAt: scheduledTime,
        status: 'scheduled',
      };
    });

    return res.json(scheduledEmails);
  } catch (error: any) {
    console.error('Error fetching scheduled emails from BullMQ:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}

export async function getSentEmails(req: Request, res: Response) {
  try {
    const rawEmails = await redis.lrange('sent_emails', 0, -1);
    const sentEmails = rawEmails.map(email => JSON.parse(email));
    return res.json(sentEmails);
  } catch (error: any) {
    console.warn('Error fetching sent emails, returning empty list:', error);
    return res.json([]);
  }
}

export async function searchEmailsHandler(req: Request, res: Response) {
  try {
    const query = req.query.q as string;
    if (!query) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }
    const results = await searchEmails(query);
    return res.json(results);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
