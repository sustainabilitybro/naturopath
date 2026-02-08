#!/bin/bash

# Global Natural Remedies Database - Deployment Script
# Usage: ./deploy.sh [vps-ip]

VPS_IP=${1:-209.126.1.127}
REMOTE_DIR="/root/global-remedies-db"

echo "Deploying to $VPS_IP..."

# Create remote directory
ssh root@$VPS_IP "mkdir -p $REMOTE_DIR"

# Sync files
rsync -avz --exclude 'node_modules' \
          --exclude '.git' \
          --exclude 'venv' \
          --exclude '__pycache__' \
          --exclude 'dist' \
          --exclude '.DS_Store' \
          --exclude '.env' \
          --exclude '.env.production' \
          ./ root@$VPS_IP:$REMOTE_DIR/

# Copy environment variables (prioritize production)
if [ -f .env.production ]; then
    echo "Using .env.production..."
    scp .env.production root@$VPS_IP:$REMOTE_DIR/.env
elif [ -f .env ]; then
    echo "Using local .env (WARNING: Development config)..."
    scp .env root@$VPS_IP:$REMOTE_DIR/
fi

# Run docker compose on remote
ssh root@$VPS_IP "cd $REMOTE_DIR && docker compose down && docker compose up -d --build"

echo "Waiting for services to initialize..."
sleep 20

# Run Ingestion
echo "Ingesting Ultra-Comprehensive Holistic Healing Guide 2026..."
ssh root@$VPS_IP "docker compose -f $REMOTE_DIR/docker-compose.yml exec -T backend python scripts/ingest_holistic_guide.py /app/data/Ultra_Comprehensive_Guide_2026.txt"

echo "Deployment complete! Visit https://$VPS_IP"
