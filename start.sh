#!/bin/bash

# Chat with Your Docs - Frontend Startup Script
echo "🎨 Starting Chat with Your Docs Frontend..."

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Using default configuration."
    echo "   Copy from .env.example and set VITE_API_BASE_URL to your backend URL"
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start frontend
echo "🌐 Frontend will be available at: http://localhost:5173"
echo "🔗 Make sure your backend is running and update VITE_API_BASE_URL in .env"
echo ""

npm run dev 