# Promotion Altitude Risk Engine AI

Decision-support promotion readiness app built with Next.js + Supabase + Hugging Face (free-tier compatible).

## Decision-Support Disclaimer
- Not for fully automated decision making.
- Human review is required for all promotion outcomes.
- Teams must monitor fairness, adverse impact, and data quality.

## Stack (Free Tier)
- Next.js on Vercel free tier
- Supabase free tier (Postgres + Auth + Realtime)
- Hugging Face Inference Providers free tier

## Environment
Copy `.env.example` to `.env.local` and set values.

Hugging Face token requirements:
- Create token on Hugging Face settings
- Enable only: `Make calls to Inference Providers`
- Disable all other scopes

## Setup
1. Install dependencies:
```bash
npm install
```
2. (Recommended local) start Supabase and auto-fill env:
```bash
npx --yes supabase init
npx --yes supabase start
npm run sync:supabase-env
```
3. Run Supabase SQL migration from `supabase/migrations/20260208_init.sql`.
4. Enable Realtime for `logs` and `promotion_scores` (already included in migration publication setup).
5. Optionally seed O*NET subset:
```bash
curl -X POST http://localhost:3000/api/onet/import -H 'content-type: application/json' -d '{"file":"data/onet_subset.json"}'
```
6. Start app:
```bash
npm run dev
```

## Core Modules
- `/setup`: company + role setup wizard, AI setup assistant, O*NET role mapping
- `/employee`: daily logs, AI extracted signals, score band, trend and warnings
- `/manager`: team dashboard, realtime updates, drill-down, what-if simulation
- `/tasks`: task assignment and evidence submission
- `/kpi-builder`: dynamic KPI add/reorder/enable/disable persisted to `roles.kpi_schema`

## Scoring
Implemented in `/lib/scoring/engine.ts` with:
- Deterministic score components (POS, CS, TAS, benchmark, sustainability)
- AI rubric score
- Controlled display fuzzing and score banding
- Missing-data penalties and anomaly checks
- Confidence scoring and data quality flags
- Explainability JSON with positive/negative contributors

## Optional Baseline ML
Train logistic regression from `data/hr_promotion.csv`:
```bash
python3 scripts/train_model.py
```
Output: `data/model_coeffs.json`

Inference is blended with 10% weight when coefficients exist.

## O*NET and Future Taxonomies
- O*NET import pipeline: `scripts/import_onet.js` + `/api/onet/import`
- ESCO/WEF placeholder: `scripts/import_esco_placeholder.md`
- Career map placeholder: `scripts/import_career_map_placeholder.md`

## Security + Governance Notes
- AI calls run server-side only.
- RLS policies restrict log access to employee and manager relationships.
- Audit events are persisted for create/update/delete actions.
- Add additional legal/compliance reviews before production use.

## Deploy (Vercel)
1. Push repository to Git provider.
2. Import project into Vercel.
3. Set environment variables from `.env.example`.
4. Ensure Supabase migration is applied and keys are valid.
