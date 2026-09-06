# 📧 ReachInbox

ReachInbox is a high-performance email scheduling and outreach management system. It allows users to compose emails, schedule them for a future date/time, and track their delivery status, all while ensuring compliance with provider rate limits.

## ✨ Features

- **📅 Smart Scheduling**: Schedule emails for any future date/time. Jobs are handled asynchronously by a robust queue system.
- **🛡️ Intelligent Rate Limiting**: Prevents provider bans by limiting outbound emails to 200 per hour. If the limit is hit, jobs are automatically delayed to the next hour.
- **📢 Slack Notifications**: Integrated Slack alerts that notify administrators in real-time when a sender's rate limit has been reached.
- **🔍 Powerful Search**: Full-text search across recipients, subjects, and bodies powered by Elasticsearch.
- **🔐 Secure Auth**: Seamless authentication using Google OAuth 2.0.
- **📊 Delivery Tracking**: Separate views for "Scheduled" and "Sent" emails to monitor outreach progress.

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js & TypeScript
- **Framework**: Express.js
- **Queue Management**: BullMQ & Redis
- **Search Engine**: Elasticsearch
- **Database**: PostgreSQL (via `pg` Pool)
- **Email Engine**: Nodemailer (Gmail SMTP)
- **Notifications**: Slack Webhooks

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS v3
- **State Management**: React Context API
- **Auth**: `@react-oauth/google`
- **HTTP Client**: Axios
- **Icons**: Lucide React

## 📂 Project Structure

```text
reachinbox-assignment/
├── backend/
│   ├── src/
│   │   ├── config/        # Redis, DB, and ES connections
│   │   ├── controllers/   # API request handlers
│   │   ├── routes/        # Express route definitions
│   │   ├── services/      # Business logic (Elasticsearch, Slack)
│   │   ├── workers/       # BullMQ background processors
│   │   └── index.ts       # Application entry point
│   └── .env               # Backend environment variables
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js pages and layouts
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # Auth and global state
│   │   └── lib/           # API client configuration
│   └── .env.local         # Frontend environment variables
└── docker-compose.yml     # Infrastructure (Redis, etc.)
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- Google Cloud Console Project (for OAuth Client ID)

### 1. Infrastructure Setup
Start the required services (Redis, etc.) using Docker:
```bash
docker-compose up -d
```

### 2. Backend Configuration
1. Navigate to the backend directory: `cd backend`
2. Create a `.env` file based on the project needs:
   ```env
   PORT=5001
   REDIS_HOST=localhost
   REDIS_PORT=6379
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ES_NODE=http://localhost:9200
   ```
3. Install dependencies and start the server:
   ```bash
   npm install
   npm run dev
   ```

### 3. Frontend Configuration
1. Navigate to the frontend directory: `cd frontend`
2. Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   ```
3. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```

## ⚙️ How it Works

1. **Scheduling**: When a user schedules an email, the backend creates a BullMQ job with a calculated `delay` based on the requested time. The email is simultaneously indexed in Elasticsearch for searchability.
2. **Processing**: The `emailWorker` picks up jobs as they expire. 
3. **Rate Limiting**: Before sending, the worker checks a Redis counter. If the sender has exceeded 200 emails in the current hour, the worker:
   - Triggers a Slack notification.
   - Uses `moveToDelayed` to push the job to the start of the next hour.
4. **Dispatch**: If under the limit, the email is sent via Nodemailer, and the record is moved to the "Sent" list in Redis.
