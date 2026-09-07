<div align="center">
  <h1>📧 ReachInbox</h1>
  <p><strong>An AI-Orchestrated, Highly Scalable Email Automation & Scheduling Platform</strong></p>
  
  [![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat&logo=next.js)](https://nextjs.org/)
  [![Express.js](https://img.shields.io/badge/Express.js-Backend-lightgrey?style=flat&logo=express)](https://expressjs.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
  [![Redis](https://img.shields.io/badge/Redis-BullMQ-dc382d?style=flat&logo=redis)](https://redis.io/)
  [![Elasticsearch](https://img.shields.io/badge/Elasticsearch-Indexing-005571?style=flat&logo=elasticsearch)](https://www.elastic.co/)
</div>

---

## 📖 Table of Contents
- [About the Project](#-about-the-project)
- [🤖 Agentic AI Methodology](#-agentic-ai-methodology)
- [✨ Key Features](#-key-features)
- [🏗️ System Architecture](#️-system-architecture)
- [💻 Tech Stack](#-tech-stack)
- [🚀 Getting Started](#-getting-started)
- [🔑 Environment Variables](#-environment-variables)
- [📡 API Documentation](#-api-documentation)
- [🗺️ Roadmap](#️-roadmap)

---

## 🚀 About the Project

**ReachInbox** is a full-stack, enterprise-grade email scheduling and outreach management platform. Designed with a microservices-inspired decoupled architecture, it handles delayed job processing, secure Google OAuth 2.0 authentication, and robust email logging without blocking the main server thread. 

This project was built to solve the challenge of executing time-delayed tasks (like scheduled emails) reliably at scale, ensuring no jobs are lost during server restarts.

---

## 🤖 Agentic AI Methodology

A defining characteristic of this project is its **Agentic AI-driven development lifecycle**. Rather than purely manual syntax writing, this system was orchestrated using advanced AI agents to accelerate scaffolding, debugging, and system integration:

* **Ollama (Local AI Infrastructure):** Utilized for local, zero-latency brainstorming and architectural decision-making (e.g., evaluating queueing systems like RabbitMQ vs. BullMQ) without exposing codebase context.
* **Claude Code (Autonomous Agent):** Acted as an autonomous engineering co-pilot directly within the terminal/IDE. Claude Code autonomously generated the frontend UI, refactored directory structures to meet Next.js App Router standards, and resolved complex backend-to-frontend payload mismatches by analyzing controller validation logic.

---

## ✨ Key Features

* **🕰️ Precision Scheduling:** Queue and delay email delivery for any specific future date and time.
* **⚡ Asynchronous Processing:** Powered by BullMQ and Redis to ensure the Express event loop is never blocked by long-running background tasks.
* **🔍 High-Performance Search:** Instant, fuzzy-matched querying across thousands of sent and scheduled campaign records via Elasticsearch.
* **🔐 Secure Authentication:** Seamless Google OAuth 2.0 integration ensuring only authorized users can dispatch campaigns.
* **📊 Real-Time Dashboard:** A modern, responsive UI built with Next.js and Tailwind CSS for monitoring campaign statuses.

---

## 🏗️ System Architecture

1. **Composition & Validation:** The Next.js client normalizes user input (converting dates to ISO 8601 strings and emails to arrays) before transmission.
2. **Queueing:** The Express backend calculates the exact millisecond delay and pushes the job to a **BullMQ** queue backed by **Redis**.
3. **Execution & Indexing:** A background worker processes the active jobs when the delay expires. Simultaneously, metadata is indexed into an **Elasticsearch** cluster.
4. **Data Retrieval:** The frontend polls the backend, which aggregates data from both Redis (queue state) and Elasticsearch (historical logs) to render the dashboard.

---

## 💻 Tech Stack

### Frontend
* **Framework:** Next.js (React), TypeScript
* **Styling:** Tailwind CSS, Lucide Icons
* **Data Fetching:** Axios
* **Auth:** `@react-oauth/google`

### Backend
* **Runtime & Framework:** Node.js, Express.js, TypeScript
* **Queue Management:** BullMQ
* **In-Memory Store:** Redis
* **Search Engine:** Elasticsearch

---

## 🚀 Getting Started

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [Docker](https://www.docker.com/) & Docker Compose
* Git

### 2. Infrastructure Setup
Boot up the Redis and Elasticsearch containers required for the backend:
```bash
docker-compose up -d