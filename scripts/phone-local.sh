#!/bin/sh
# The app in Expo Go on a phone, against the Supabase running on this Mac (not demo data).
# The phone must be on the same Wi-Fi. Needs `npx supabase start`, and for AI readings
# `npx supabase functions serve --env-file supabase/functions/.env` in another terminal.
set -e
cd "$(dirname "$0")/.."
ip=$(ipconfig getifaddr en0)
anon=$(npx supabase status -o env 2>/dev/null | sed -n 's/^ANON_KEY="\(.*\)"$/\1/p')
if [ -z "$ip" ] || [ -z "$anon" ]; then
  echo "Needs Wi-Fi and a running local Supabase (npx supabase start)." >&2
  exit 1
fi
EXPO_PUBLIC_DEMO=0 EXPO_PUBLIC_SUPABASE_URL="http://$ip:54321" EXPO_PUBLIC_SUPABASE_ANON_KEY="$anon" \
  exec npx expo start --go --port "${PORT:-8084}"
