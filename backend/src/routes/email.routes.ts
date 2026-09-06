import { Router } from 'express';
import { scheduleEmail, searchEmailsHandler, getScheduledEmails, getSentEmails } from '../controllers/email.controller';

const router = Router();

router.post('/schedule', scheduleEmail);
router.get('/search', searchEmailsHandler);
router.get('/scheduled', getScheduledEmails);
router.get('/sent', getSentEmails);

export default router;
