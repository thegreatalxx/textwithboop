<!-- convex-ai-start -->
This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read `convex/_generated/ai/guidelines.md` first** for important guidelines on how to correctly use Convex APIs and patterns. The file contains rules that override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running `npx convex ai-files install`.
<!-- convex-ai-end -->

## Boop CLI

Manage skills from the command line:

```bash
# Search for skills
boop search youtube
boop s youtube

# Install a skill
boop install youtube-script-writer
boop i youtube-script-writer

# Add to active skills
boop add youtube-script-writer
boop a youtube-script-writer

# List active skills
boop list
boop ls

# Remove a skill
boop remove youtube-script-writer
boop rm youtube-script-writer
```

## Skills Structure

Skills live in the `skills/` directory:

```
skills/
├── youtube-script-writer/
│   ├── package.json
│   └── SKILL.md
└── cold-email-writer/
    ├── package.json
    └── SKILL.md
```

Each skill needs:
- `package.json` — name, displayName, description, tags
- `SKILL.md` — skill definition with YAML frontmatter

## Marketplace

The marketplace is at `/marketplace/` — deploy to Vercel for a public skill marketplace with GitHub OAuth auth.

See `/marketplace/README.md` for deployment instructions.