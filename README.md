<div align="center">
  <h1>📧 ReachInbox</h1>
  <p><strong>The ultimate automated email scheduling and outreach management platform built for extreme scalability.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Build-Passing-brightgreen?style=for-the-badge&logo=github-actions" alt="Build Passing">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License MIT">
    <img src="https://img.shields.io/badge/Version-1.0.0-blue?style=for-the-badge" alt="Version 1.0.0">
    <img src="https://img.shields.io/badge/PRs-Welcome-orange?style=for-the-badge" alt="PRs Welcome">
  </p>

  <p>
    <a href="#-about-the-project">About</a> •
    <a href="#-key-features">Features</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-api-documentation">API</a>
  </p>
</div>

---

## 📖 About the Project

**ReachInbox** is a high-performance, full-stack platform designed to handle large-scale automated email outreach. Unlike traditional email tools that struggle with time-delayed execution and search latency, ReachInbox leverages a decoupled architecture combining asynchronous background processing with a powerful search engine.

It solves the "Delayed Execution" problem by offloading tasks to a distributed queue, ensuring that your application remains responsive while thousands of emails are scheduled for the future.

### 🤖 Agentic AI Development Methodology

This project is a showcase of modern **Agentic AI Engineering**. I didn't just use AI for snippets; I acted as a **Systems Architect** orchestrating a multi-agent workflow to build the entire platform:

- **Local Intelligence (Ollama):** I utilized local LLMs via Ollama for deep architectural brainstorming, comparing queueing strategies (e.g., BullMQ vs. RabbitMQ) and designing the data schema without compromising codebase privacy.
- **Autonomous Engineering (Claude Code):** I employed Claude Code as an autonomous agent to handle the "heavy lifting" of software engineering. This included:
    - **Complex Scaffolding:** Rapidly generating the Next.js App Router structure and Express boilerplate.
    - **Cross-File Refactoring:** Simultaneously updating API payloads across the frontend (Axios) and backend (Zod/TypeScript) to ensure strict type alignment.
    - **Autonomous Debugging:** Using the agent to trace asynchronous race conditions in the BullMQ worker and implementing robust retry logic.

---

## ✨ Key Features

- **🕰️ Precision Smart Scheduling:** Schedule emails for any future timestamp. The system calculates exact millisecond delays for high-precision delivery.
- **⚡ BullMQ & Redis Backend:** Asynchronous job processing ensures the main event loop is never blocked. Redis provides the durability needed to survive server restarts.
- **🔍 Elasticsearch Indexing:** Forget slow SQL `LIKE` queries. We use Elasticsearch for high-performance, fuzzy-matched searching across millions of sent and scheduled logs.
- **🔐 Enterprise Auth:** Fully integrated Google OAuth 2.0 flow for secure, seamless user onboarding and API access.
- **📊 Real-time Monitoring:** A polished, responsive dashboard built with Next.js and Tailwind CSS to track campaign health and delivery status.

---

## 💻 Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | `Next.js 14`, `TypeScript`, `Tailwind CSS` | Modern, SSR-ready UI with type-safe components |
| **State/API** | `Axios`, `React Query` | Efficient data fetching and state synchronization |
| **Backend** | `Node.js`, `Express.js`, `TypeScript` | High-throughput REST API and orchestration |
| **Queue** | `BullMQ`, `Redis` | Distributed task queue for delayed email dispatch |
| **Search** | `Elasticsearch` | Full-text search and analytical logging |
| **Auth** | `Google OAuth 2.0` | Secure identity management |

---

## 🗺️ Project Structure

```text
reachinbox/
├── 📂 frontend/                # Next.js Application
│   ├── 📂 app/                # App Router (Pages & Layouts)
│   ├── 📂 components/          # Atomic UI Components
│   ├── 📂 hooks/              # Custom React Hooks
│   ├── 📂 lib/                # Axios config & Utils
│   └── 📂 types/              # Shared TS Interfaces
├── 📂 backend/                 # Express.js Server
│   ├── 📂 src/
│   │   ├── 📂 controllers/    # Route handlers
│   │   ├── 📂 services/       # Business logic (Email, Queue)
│   │   ├── 📂 workers/         # BullMQ Job Processors
│   │   ├── 📂 middleware/     # Auth & Validation
│   │   └── 📂 config/          # Redis & Elasticsearch setup
│   └── 📄 package.json
├── 📄 docker-compose.yml       # Infrastructure (Redis, Elasticsearch)
└── 📄 README.md
```

---

## 🚀 Getting Started

### 📋 Prerequisites
- **Node.js** (v18+)
- **Docker & Docker Compose** (for infrastructure)
- **Google Cloud Console Account** (for OAuth credentials)

### 🛠️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/reachinbox.git
   cd reachinbox
   ```

2. **Spin up Infrastructure:**
   Launch Redis and Elasticsearch using Docker:
   ```bash
   docker-compose up -d
   ```

3. **Configure Backend:**
   ```bash
   cd backend
   npm install
   cp .env.example .env # Add your Google Client ID, Secret, and Redis URL
   npm run dev
   ```

4. **Configure Frontend:**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env # Add your Backend API URL and Google Client ID
   npm run dev
   ```

5. **Access the App:**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📡 API Documentation

All requests must include a valid `Authorization: Bearer <token>` header.

| Endpoint | Method | Payload | Description |
| :--- | :--- | :--- | :--- |
| `/api/emails/schedule` | `POST` | `{ to, subject, body, scheduleTime }` | Queues an email for future delivery |
| `/api/emails/scheduled` | `GET` | `N/A` | Fetches all pending emails from the queue |
| `/api/emails/sent` | `GET` | `N/A` | Retrieves history of successfully sent emails |
| `/api/emails/search` | `GET` | `?q=search_term` | Fuzzy search through logs via Elasticsearch |

---

## 🛠️ Challenges Solved

### 1. Strict Payload Alignment
During development, I encountered frequent `400 Bad Request` errors due to date-string mismatches between the Next.js frontend and the Express backend. 
**Solution:** I used Claude Code to implement a shared TypeScript interface layer and strict Zod validation on the backend, ensuring the `scheduleTime` was always normalized to ISO 8601 before hitting the BullMQ delay calculator.

### 2. Nested Git Submodule Conflicts
Early in the scaffolding phase, the project suffered from nested `.git` directories which blocked proper tracking of the monorepo structure.
**Solution:** I resolved this by manually purging nested `.git` folders and re-initializing the root repository, then implementing a proper directory-based separation for the frontend and backend to maintain a clean commit history.

---

<div align="center">
  <p>Built with ❤️ and Agentic AI</p>
  <p><strong>Contributions are welcome! Please check the contributing guidelines.</strong></p>
</div>
