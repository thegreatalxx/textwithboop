# Boop Marketplace

A standalone skill marketplace deployable to Vercel.

## Quick Deploy

```bash
cd marketplace
cp .env.example .env.local
# Fill in your environment variables
npm install
npx convex dev
npm run dev:next
```

## Environment Variables

| Variable | Description |
|---------|-------------|
| `CONVEX_URL` | Your Convex deployment URL |
| `NEXTAUTH_SECRET` | Random string for NextAuth |
| `NEXTAUTH_URL` | Your app URL |
| `GITHUB_CLIENT_ID` | GitHub OAuth app client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth app client secret |
| `GITHUB_TOKEN` | GitHub personal access token (for syncing repos) |

## GitHub OAuth Setup

1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create new OAuth App
3. Set callback URL to `{your-url}/api/auth/callback/github`
4. Copy Client ID and Secret to `.env.local`

## Deploy to Vercel

```bash
npm i -g vercel
vercel
# Follow prompts, add env vars in Vercel dashboard
```

## CLI Commands

From any Boop project:

```bash
boop install youtube-script-writer  # Install from marketplace
boop add youtube-script-writer     # Add to active skills
boop search youtube               # Search marketplace
boop list                       # List active skills
```

## Adding Skills

### Local Skills

Create in `skills/` directory:

```
skills/my-skill/
├── package.json
└── SKILL.md
```

### Publish to Marketplace

1. Push to GitHub
2. Run: `boop publish --repo https://github.com/user/repo`
3. Or submit manually via marketplace UI