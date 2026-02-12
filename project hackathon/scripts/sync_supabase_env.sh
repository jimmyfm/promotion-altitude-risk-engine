#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env.local"

if command -v supabase >/dev/null 2>&1; then
  SB="supabase"
else
  SB="npx --yes supabase"
fi

STATUS_ENV="$($SB status -o env 2>/dev/null || true)"
if [ -z "$STATUS_ENV" ]; then
  echo "Local Supabase is not running. Start it with: $SB start"
  exit 1
fi

URL="$(echo "$STATUS_ENV" | awk -F= '/API_URL/ {print $2; exit}')"
ANON="$(echo "$STATUS_ENV" | awk -F= '/ANON_KEY/ {print $2; exit}')"
SERVICE="$(echo "$STATUS_ENV" | awk -F= '/SERVICE_ROLE_KEY/ {print $2; exit}')"

if [ -z "$URL" ] || [ -z "$ANON" ] || [ -z "$SERVICE" ]; then
  echo "Could not parse Supabase env from 'supabase status -o env'."
  exit 1
fi

cat > "$ENV_FILE" <<EOT
NEXT_PUBLIC_SUPABASE_URL=$URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON
SUPABASE_SERVICE_ROLE_KEY=$SERVICE
HF_TOKEN=$HF_TOKEN
HF_SENTIMENT_MODEL=distilbert-base-uncased-finetuned-sst-2-english
HF_EMOTION_MODEL=j-hartmann/emotion-english-distilroberta-base
HF_SUMMARY_MODEL=facebook/bart-large-cnn
EOT

echo "Wrote $ENV_FILE with live local Supabase values + HF token."
