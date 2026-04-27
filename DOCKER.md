# Running Boop with Docker

Run Boop as a permanent background service using Docker Compose.

## Why Docker?

- Survives reboots and terminal closings
- Auto-restarts on crash
- Clean log management
- Proper background service

## Prerequisites

- [Docker](https://docker.com) installed
- [Docker Compose](https://docs.docker.com/compose/install/) installed
- Already signed in to Claude Code on your host

```bash
claude  # sign in once, then Ctrl-C to exit
```

## Quick Start

### 1. One-time setup

```bash
# Deploy Convex (if not already done)
npx convex deploy

# Copy env template and fill in your values
cp .env.example .env.local
```

### 2. Run permanently

```bash
docker compose up -d
```

### 3. Check it's running

```bash
docker compose ps
docker compose logs -f
```

## Services

| Service | Port | Description |
|---------|------|-------------|
| server | 3456 | Express backend + agent loop |
| debug | 5173 | Vite debug dashboard |
| tunnel | - | Cloudflare Tunnel (optional) |

## Cloudflare Tunnel (Optional)

Get a stable public URL for Sendblue webhooks:

```bash
# First: authenticate cloudflared
cloudflared tunnel login

# Then run with tunnel profile
docker compose --profile tunnel up -d
```

This gives you a persistent URL like `https://your-tunnel-name.trycloudflare.com`.

## Managing the Service

```bash
# View logs
docker compose logs -f

# Restart after code changes
docker compose up -d --build

# Stop
docker compose down

# Stop and removes volumes
docker compose down -v
```

## Environment Variables

Create `.env.local`:

```
# Required
ANTHROPIC_API_KEY=sk-...  # OR rely on Claude Code credentials
CONVEX_URL=https://your-deployment.convex.cloud

# Optional (for Sendblue)
SENDblue_API_KEY=...
SENDblue_API_SECRET=...
PUBLIC_URL=https://your-public-url.com
```

## Claude Code Credentials

The server container mounts `~/.claude` read-only from your host. This lets the Agent SDK reuse your existing Claude Code session — no `ANTHROPIC_API_KEY` needed.

## Troubleshooting

### Container won't start

```bash
# Check logs
docker compose logs server

# Rebuild after changes
docker compose up -d --build
```

### Health check failing

```bash
docker compose logs server | grep health
```

### Convex connection issues

Ensure you've run `npx convex deploy` at least once before container starts.

## Development vs Docker

`npm run dev` still works exactly as before. Docker is purely additive.

```bash
# Dev mode (terminal stays open)
npm run dev:parallel

# Docker mode (runs in background)
docker compose up -d
```

## Cleanup

```bash
# Remove all containers, networks, and volumes
docker compose down -v

# Remove built images
docker compose down --rmi local
```