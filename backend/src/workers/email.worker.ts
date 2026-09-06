import { Worker, Job } from 'bullmq';
import nodemailer from 'nodemailer';
import redis from '../config/redis';
import { notifyRateLimitReached } from '../services/slack.service';

const MAX_EMAILS_PER_HOUR = 200;

const emailWorker = new Worker(
  'email-queue',
  async (job: Job) => {
    const { senderEmail, recipientEmail, subject, body } = job.data;

    console.log(`[Worker] Processing job ${job.id} for ${recipientEmail}...`);

    // 1. Setup Nodemailer transporter using environment variables
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465', // use SSL if port is 465
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // 2. Redis-backed rate limiting
    const currentHour = new Date().toISOString().substring(0, 13); // YYYY-MM-DDTHH
    const limitKey = `rate_limit:${senderEmail}:${currentHour}`;

    const currentCount = await redis.incr(limitKey);
    if (currentCount === 1) {
      await redis.expire(limitKey, 3600);
    }

    if (currentCount > MAX_EMAILS_PER_HOUR) {
      console.warn(`[Worker] Rate limit reached for ${senderEmail}. Delaying job.`);
      await notifyRateLimitReached(senderEmail);

      // Delay job to the start of the next hour
      const now = new Date();
      const nextHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0, 0, 0);
      const delay = nextHour.getTime() - now.getTime();

      await job.moveToDelayed(Date.now() + delay);
      return;
    }

    // 3. Send Email with error handling
    try {
      const info = await transporter.sendMail({
        from: senderEmail,
        to: recipientEmail,
        subject,
        text: body,
      });
      console.log(`[Worker] Email successfully sent to ${recipientEmail}: ${info.messageId}`);

      // Save to "Sent Emails" list in Redis
      const sentEmailData = {
        id: job.id,
        to: recipientEmail,
        subject,
        sentAt: new Date().toISOString(),
        status: 'sent',
      };
      await redis.lpush('sent_emails', JSON.stringify(sentEmailData));
      await redis.ltrim('sent_emails', 0, 99); // Keep last 100 sent emails
    } catch (error: any) {
      console.error(`[Worker] Failed to send email to ${recipientEmail}:`, error);
      throw error; // Throw so BullMQ knows the job failed and can retry
    }

    // 4. Mandatory 2-second delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
  },
  {
    connection: redis,
    concurrency: 5
  }
);

export { emailWorker };
