#!/bin/sh
# The app in Expo Go on a phone, against the hosted "Apps" Supabase project (not demo data).
# Works on any network. Reads the project URL and anon key from .env.hosted (not committed).
set -e
cd "$(dirname "$0")/.."
if [ ! -f .env.hosted ]; then
  echo "Missing .env.hosted (EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY)." >&2
  exit 1
fi
set -a
. ./.env.hosted
set +a
EXPO_PUBLIC_DEMO=0 exec npx expo start --go --port "${PORT:-8085}"
