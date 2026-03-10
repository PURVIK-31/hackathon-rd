[![Geonix Poster](https://i.postimg.cc/5NqHB8nR/Gemini_Generated_Image_lhsu6clhsu6clhsu.png)](https://postimg.cc/BXbQsPWT)

# Geonix — AI-Powered Automated Social Media Marketing Platform
**Team:** Tech Avinya

> **AUTOMATE CONTENT. OPTIMIZE CAMPAIGNS. SCALE ENGAGEMENT.**

Geonix is a full-stack AI marketing platform that automates end-to-end social media campaign management — from AI-driven content creation and intelligent scheduling to real-time engagement tracking and dynamic campaign optimization.

---

## Links
- **Live Project:** `www.geonix.live`
- **GitHub Repo:** `https://github.com/AshKatale/ai-for-bharat`
- **Demo Video (≤ 3 mins):** `https://www.youtube.com/watch?v=G9nuxN81Md4`

---

## Problem Statement
Build an AI-powered automated social media marketing tool that manages and optimizes campaigns.
The system should automatically generate social media content, schedule posts at optimal times, analyze audience behavior, and track engagement metrics.
It should adjust campaigns dynamically based on real-time performance data to improve marketing effectiveness.

---

## Solution Overview
Geonix provides an end-to-end campaign workflow:

1. **AI Content Generation** — Automatically create platform-specific posts, image ads, and video reels using GenAI.
2. **Campaign Planning & Scheduling** — Create campaigns with goals, audiences, budgets, and timelines; schedule posts at AI-recommended optimal windows.
3. **Engagement & Audience Analytics** — Track impressions, likes, shares, comments, and clicks; view per-campaign and cross-platform performance trends.
4. **Dynamic Optimization** — Continuously evaluate campaign outputs, identify underperforming areas, and suggest next best actions for improved reach and conversions.

---

## Core Features

### 1) AI Social Content Generation
- **Post generation** with platform-aware style, tone, CTA, hashtags, and estimated engagement (LinkedIn, Instagram, Twitter/X, Facebook, YouTube)
- **Image ad generation** for visual campaigns
- **Video reel generation** for short-form social media marketing

### 2) Campaign Management
- Create, update, list, and delete marketing campaigns
- Define campaign goals, target audience, platform mix, and budget
- Link scheduled posts directly to campaigns

### 3) Smart Post Scheduling
- Schedule future posts across platforms with campaign mapping
- Analytics-driven optimal posting time recommendations

### 4) Analytics Dashboard
- Overall analytics by user and per-campaign analytics
- Platform breakdown, engagement trends, and engagement rate computation
- Optimal posting time suggestions based on engagement patterns

### 5) Audience Behavior & Sentiment Intelligence
- Audience insight workflows with dedicated dashboard
- Sentiment + competitor intelligence pipeline
- Data-backed guidance for adjusting campaign strategy

### 6) Social Publishing Integration
- LinkedIn OAuth flow and direct publishing

---

## Why AI Is Critical Here
- **Speed:** Generate multi-platform content instantly instead of manual drafting.
- **Relevance:** Tailor language, tone, and CTAs by platform and audience context.
- **Optimization:** Learn from real engagement metrics and improve future outputs.
- **Scalability:** Run many campaigns with fewer manual operations.
- **Intelligence:** Combine retrieval, sentiment analysis, and model-driven evaluation for smarter decisions.

---

## Architecture
### Solution Architecture Diagram
[![Technical-architecture.png](https://i.postimg.cc/d1YRQJ1d/Technical-architecture.png)](https://postimg.cc/sBTGwd5D)

High-level flow:
- **Frontend (React/Vite)** — campaign dashboards, content generators, analytics views
- **Backend (Express)** — API orchestration, campaign/post/analytics CRUD, AI service integration
- **AI Services** — Gemini for post generation, Stable Diffusion for images, AWS Bedrock for video
- **Data Layer** — DynamoDB, S3, vector DB for campaign records, metrics, and generated assets

---

## Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **AI / GenAI:** Gemini, AWS Bedrock (Nova Reel), Stable Diffusion WebUI
- **Intelligence:** Tavily Search API, vector retrieval, sentiment/competitor analysis
- **Storage & Data:** DynamoDB, Amazon S3, AstraDB (vector)
- **Auth & Security:** JWT-based authentication
- **Social Integrations:** LinkedIn OAuth + posting

---

# Developer / Codebase Guide

## Repository Structure
```txt
client/                # React frontend (dashboard, pages, routes, UI)
server/                # Express backend
  controllers/         # API controllers (campaigns, posts, analytics, etc.)
  routes/              # Route definitions
  models/              # Data models
  services/            # AI + business logic services
  config/              # Environment and service configuration
vector-db/             # Vector data/retrieval support
```

## Key Entry Points
### Frontend
- `client/src/main.jsx` — React bootstrap
- `client/src/App.jsx` — root component
- `client/src/routes/AppRoutes.jsx` — route map (landing, auth, dashboard, generators, analytics)

### Backend
- `server/server.js` — Express server entry, mounts all `/api/*` routes
- `server/config/env.js` — central env config
- `server/.env.example` — environment variable template

---

## Local Setup

### Prerequisites
- Node.js 18+
- npm

### 1) Install dependencies
```bash
cd client && npm install
cd ../server && npm install
```

### 2) Configure backend environment
```bash
cd server
cp .env.example .env
```

Recommended keys:
- `PORT`, `NODE_ENV`, `JWT_SECRET`
- `GEMINI_API_KEY`
- `TAVILY_API_KEY`
- `VECTOR_DB_URL` (defaults to `http://localhost:8081`)
- `SD_WEBUI_URL` (defaults to `http://127.0.0.1:7860`)
- AWS credentials/region (if using Bedrock-backed video generation)

### 3) Run development servers
**Backend**
```bash
cd server && npm run dev
```

**Frontend**
```bash
cd client && npm run dev
```

---

## Backend API Surface

### Health
- `GET /api/health`

### Users (`/api/users`)
- `POST /signup`
- `POST /login`
- `GET /username/:username`

### Campaigns (`/api/campaigns`)
- `GET /` — list all campaigns
- `GET /user/:userId` — campaigns by user
- `GET /:id` — single campaign
- `POST /` — create campaign
- `PUT /:id` — update campaign
- `DELETE /:id` — delete campaign

### Scheduled Posts (`/api/scheduled-posts`)
- `GET /` — list all posts
- `GET /user/:userId` — posts by user
- `GET /campaign/:campaignId` — posts by campaign
- `GET /:id` — single post
- `POST /` — create scheduled post
- `PUT /:id` — update post
- `DELETE /:id` — delete post

### Analytics (`/api/analytics`)
- `GET /user/:userId` — overall metrics, platform breakdown, engagement trends, optimal times
- `GET /campaign/:campaignId` — per-campaign performance

### AI Content Generation (`/api/products`)
- `POST /generate-post` — AI social media post
- `POST /generate-image-ad` — AI image creative
- `POST /generate-video` — AI video reel

### Sentiment Intelligence (`/api/sentiment`)
- `POST /analyze/:productId` — sentiment + competitor intelligence pipeline

### LinkedIn Integration
- `GET /auth/linkedin` — initiate OAuth
- `GET /auth/linkedin/callback` — OAuth callback
- `GET /auth/linkedin/status` — check auth status
- `POST /linkedin/post` — publish post

### Additional AI Evaluation Flows
- `/api/geo` — GEO analysis sessions
- `/api/questions` — AI question generation
- `/api/evaluate` — cross-model evaluation

---

## Hackathon Checklist
- **Generate content automatically** ✅ — `generate-post`, `generate-image-ad`, `generate-video`
- **Schedule at optimal times** ✅ — scheduled post APIs + optimal time analytics
- **Analyze audience behavior** ✅ — analytics + audience/sentiment intelligence
- **Track engagement metrics** ✅ — impressions, likes, shares, comments, clicks aggregation
- **Dynamic campaign optimization** ✅ — data-driven recommendations via analytics + AI evaluation

---

## Team
**Tech Avinya**
