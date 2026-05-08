#!/usr/bin/env bash
set -e

echo "📦  Installing backend dependencies..."
npm install --no-audit --no-fund --silent

echo "📦  Installing client dependencies..."
cd client
npm install --no-audit --no-fund --silent
cd ..

echo "🛠️   Building client bundle..."
npm run build --silent

echo ""
echo "✅  Setup complete."
echo ""
echo "→  Run the app with:    node server.js"
echo "→  Then open the auto-forwarded port 3000 (preview tab opens automatically)"
echo ""
