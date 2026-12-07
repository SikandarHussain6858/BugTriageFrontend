# Bug Triage Frontend

React + Vite web dashboard for the [Automated Bug Report Triage System](https://github.com/SikandarHussain6858/Automated-Bug-Triage-System), enabling teams to submit bug reports, inspect ML/CodeBERT triage predictions, and manage tickets.

**Live Demo:** https://bug-triage-frontend.vercel.app

## Features

- **Authentication & Protected Routes:** Login and registration flows with context-based auth and route guards (`/login`, `/register`).
- **Triage Dashboard:** Analytics and visualizations powered by Recharts (`/dashboard`).
- **Ticket Management:** Create new bug reports (`/tickets/new`), browse all tickets (`/tickets`), view assigned tickets (`/my-tickets`), and inspect ticket details (`/tickets/:id`).
- **Teams & Labels:** Organize engineering teams (`/teams`) and triage labels (`/labels`).

## Tech Stack

- **Framework:** React 19, Vite 8
- **Routing:** React Router DOM 7
- **Data & Charts:** Axios, Recharts
- **Icons:** Lucide React

## Environment Setup

Copy `.env.example` to `.env` and point `VITE_API_BASE_URL` to your running backend API:

```bash
cp .env.example .env
```

```env
VITE_API_BASE_URL=http://localhost:8000
```

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run ESLint
npm run lint
```
