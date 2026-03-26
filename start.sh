#!/usr/bin/env bash
# LearnAI startup script
# Usage: bash start.sh

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  LearnAI v2.0 — Startup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Backend
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "⚠️  Created backend/.env from example. Add your GROQ_API_KEY before running."
  exit 1
fi

if [ ! -d "venv" ]; then
  echo "→ Creating virtualenv..."
  python3 -m venv venv
fi

source venv/bin/activate
echo "→ Installing backend dependencies..."
pip install -r requirements.txt -q

echo "→ Starting API server on http://localhost:8000"
echo "→ API docs: http://localhost:8000/api/docs"
echo ""
uvicorn main:app --reload --port 8000
