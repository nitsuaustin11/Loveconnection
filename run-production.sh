#!/bin/bash

echo "Starting application in PRODUCTION mode..."
echo "This will use the PostgreSQL database for all storage."
echo ""

# Set environment to production
export NODE_ENV=production

# Start the server
tsx server/index.ts