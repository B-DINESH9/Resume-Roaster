# RoastMyResume

## Overview

A fun, shareable resume critique tool with two modes: savage roast and constructive help. Users upload a PDF or paste resume text, get AI-powered feedback, a score out of 100, and a shareable PNG card.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS (black/yellow theme)
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit AI Integrations (gpt-5.1)
- **Auth**: Clerk (Replit-managed)

## Features

- **Roast Mode**: Brutally honest, comedic critique with actionable fixes
- **Help Mode**: Section-by-section polite feedback, bullet rewrites, ATS keyword check
- **Resume Score**: 5 dimensions (Clarity, Impact, Specificity, Formatting, Targeting) + total out of 100
- **PDF Upload**: FileReader text extraction from PDFs
- **Share Card**: Beautiful yellow card with score + funny line, downloadable as PNG via html-to-image
- **History**: Saved analyses per user (requires Clerk auth)
- **Guest Mode**: One free roast without login; login to save history

## Key Routes

- `GET /api/healthz` — health check
- `POST /api/resumes/analyze` — analyze resume text (roast or help mode)
- `GET /api/resumes` — list saved analyses (auth required)
- `GET /api/resumes/:id` — get a specific analysis
- `POST /api/resumes/:id/save` — save to user history (auth required)
- `GET /api/resumes/stats` — user stats (auth required)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## DB Schema

- `resume_analyses` — stores all resume analyses (userId, mode, text, scores, roasts, sectionFeedback, bulletRewrites, etc.)

## Auth Notes

- Clerk proxyUrl is only set in production (when publishable key starts with `pk_live_`)
- In development, Clerk loads directly from their CDN
- Clerk proxy middleware at `/api/__clerk` (only active in production)
