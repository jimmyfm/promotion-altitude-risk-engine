# Promotion Altitude Risk Engine — AI + Benchmark Edition

This project implements a next‑generation version of the Promotion Altitude Risk Engine.  It combines a deterministic risk model, benchmark datasets, a database, and a flexible AI explanation layer powered by free‑tier inference providers.  The application runs entirely locally, requires no paid subscriptions, and includes a fallback explanation engine to guarantee a smooth demo even if all external AI services are unavailable.

## Features

- **Next.js (App Router) + TypeScript** – modern React framework with server components and API routes.
- **Tailwind CSS** – executive‑quality design with responsive layouts, KPI cards, and subtle motion.  Components are handcrafted with utility classes; the shadcn/ui library is optional and not required.
- **Prisma & SQLite** – local database for role benchmarks and expectations, seeded from public data.
- **Free‑tier AI integration** – automatically selects the best available free AI API provider (OpenAI, Hugging Face, Cohere, or others) using environment variables; falls back to a deterministic explanation if all providers are exhausted or unavailable.
- **Benchmark comparison** – compares user inputs to typical role expectations derived from open datasets (e.g., O*NET) and highlights gaps.
- **Interactive risk simulation** – input panel captures structured data and free‑form context; outputs cognitive load, responsibility increase, benchmark gap score, final risk classification, and AI narrative.
- **Demo mode** – includes preset scenarios and an offline‑safe mode that demonstrates the product without any external dependencies.

## Prerequisites

1. Node.js >= 18.
2. (Optional) API keys for one or more AI providers.
3. No paid plans required – everything works with free tiers or fallback mode.

## Setup Instructions

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Generate Prisma client and seed the database**

   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   ```

   The Prisma schema and seed script will create a local `sqlite` database (by default `dev.db`) in the project root containing role benchmarks and expectations.  You can change the file name by editing the `DATABASE_URL` in `.env`.

3. **Configure environment variables**

   Copy `.env.example` to `.env` and add any API keys you have available:

   ```bash
   cp .env.example .env
   # then edit .env
   ```

   Supported environment variables:

   - `OPENAI_API_KEY` – optional OpenAI key (for ChatGPT API).
   - `HF_API_KEY` – optional Hugging Face API key for free inference models.
   - `COHERE_API_KEY` – optional Cohere free tier key.

   The application will automatically choose the first available provider.  If none are present or if all providers return errors (e.g., 429), the system will fall back to a deterministic explanation.

4. **Run the development server**

   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:3000`.  It includes a demo mode accessible via the “Load Executive Demo” button.

5. **Deployment**

   The application is designed to run locally but can also be deployed to any platform that supports Next.js and Node.js.  You may optionally create a free Supabase or Neon account and update the `DATABASE_URL` in `.env` to connect to a hosted Postgres instance.

## Demo Script (30 seconds)

1. Visit `http://localhost:3000` – note the executive design and clean typography.
2. Click one of the “Load Demo” buttons (e.g. Demo 1, Demo 2 or Demo 3) to prefill a scenario.  Observe the gauge animating and the benchmark comparison panel highlighting the gaps.
3. Read the AI explanation card.  If external AI is available, it will provide a rich narrative; otherwise, a deterministic fallback will appear with actionable insights.
4. Toggle “Simulate With Increased Support” to see how mentorship reduces the risk in a side‑by‑side view.
5. Modify inputs and free‑form context to explore how the model adapts to different scenarios.

## File Structure

```
promotion-altitude-risk-engine-ai/
├── package.json
├── tsconfig.json
├── next.config.js
├── postcss.config.js
├── tailwind.config.js
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── data.db (generated)
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   └── layout.tsx
│   ├── components/
│   │   ├── InputPanel.tsx
│   │   ├── RiskGauge.tsx
│   │   ├── AIExplanation.tsx
│   │   ├── BenchmarkPanel.tsx
│   │   └── (other components)
│   ├── lib/
│   │   ├── prisma.ts
│   │   └── ai.ts
│   ├── utils/
│   │   ├── riskEngine.ts
│   │   └── fallbackExplain.ts
│   └── app/api/
│       └── explain/route.ts
└── .env.example
```

## Licence

This project uses only free and open data sources and is provided under the MIT licence.