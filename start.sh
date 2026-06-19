#!/bin/bash
# ─── SecureBank OWASP Demo — Quick Start ──────────────────────────────────────

echo ""
echo "🏦 SecureBank™ OWASP Top 10 Demo"
echo "=================================="
echo ""

# Install backend deps if needed
if [ ! -d "backend/node_modules" ]; then
  echo "📦 Installing backend dependencies..."
  (cd backend && npm install)
fi

# Install frontend deps if needed
if [ ! -d "frontend/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  (cd frontend && npm install)
fi

echo ""
echo "🚀 Starting backend on http://localhost:4000 ..."
(cd backend && node index.js) &
BACKEND_PID=$!

sleep 2

echo "🎨 Starting frontend on http://localhost:5173 ..."
(cd frontend && npm run dev -- --open) &
FRONTEND_PID=$!

echo ""
echo "✅ Both servers running!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:4000"
echo ""
echo "   Login: alice / password123"
echo ""
echo "Press Ctrl+C to stop both servers."

# Wait and cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Servers stopped.'" EXIT
wait
