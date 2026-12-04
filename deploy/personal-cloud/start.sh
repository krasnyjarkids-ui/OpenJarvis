#!/usr/bin/env bash
# Run on a Linux VPS with Docker Engine and Compose v2 already installed.
set -euo pipefail
umask 077
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
command -v docker >/dev/null || { echo "Install Docker Engine and Compose v2 first." >&2; exit 1; }
command -v openssl >/dev/null || { echo "Install openssl first." >&2; exit 1; }
docker compose version >/dev/null
secret_dir="${XDG_CONFIG_HOME:-$HOME/.config}/jarvis-cloud"
mkdir -p "$secret_dir"
chmod 700 "$secret_dir"
env_file="$secret_dir/server.env"
if [[ ! -e "$env_file" ]]; then
  printf 'OPENJARVIS_API_KEY=%s\nJARVIS_MODEL=qwen3.5:4b\n' "$(openssl rand -hex 32)" > "$env_file"
fi
chmod 600 "$env_file"
compose() { docker compose --env-file "$env_file" -f compose.yaml "$@"; }
compose config --quiet
compose up -d --wait ollama
model="$(sed -n 's/^JARVIS_MODEL=//p' "$env_file" | head -n 1)"
model="${model:-qwen3.5:4b}"
compose exec -T ollama ollama pull "$model"
compose up -d --build jarvis
echo "Waiting for JARVIS health endpoint..."
for ((i=0;i<60;i++)); do
  if curl --fail --silent --max-time 3 http://127.0.0.1:8000/health >/dev/null; then
    echo "Local health endpoint responds. Remote access still needs Tailscale."
    echo "Private API key file: $env_file (do not share or commit)"
    exit 0
  fi
  sleep 3
done
compose ps
echo "Health check did not pass; inspect compose logs." >&2
exit 1
