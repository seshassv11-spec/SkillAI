#!/usr/bin/env bash
set -euo pipefail
cd "$HOME"
mkdir -p "$HOME/skillai"
stage=$(mktemp -d "$HOME/skillai/release.XXXXXXXX")
tar -xzf skillai-release.tar.gz -C "$stage"
cd "$stage"
compose=(sudo -n docker compose -p skillai)
"${compose[@]}" config --quiet
"${compose[@]}" build api
"${compose[@]}" up -d ollama
"${compose[@]}" run --rm model
"${compose[@]}" up -d --no-deps --force-recreate api web
"${compose[@]}" exec -T ollama ollama show qwen2.5:3b >/dev/null
curl -fsS --retry 12 --retry-delay 5 --retry-all-errors http://127.0.0.1:8080/health
curl -fsS http://127.0.0.1:8080/ai-tutor.html -o /dev/null
ln -sfn "$stage" "$HOME/skillai/current"
