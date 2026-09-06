import 'dotenv/config';
import app from './app';
import { emailWorker } from './workers/email.worker';

const PORT = process.env.PORT || 5001;

// Starting the worker here ensures it's processing jobs while the server is up
console.log('Starting Email Worker...');
emailWorker;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
