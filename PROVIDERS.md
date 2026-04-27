# Chat & AI Providers

## Chat Providers

| Provider | Type | Env Vars | Notes |
|----------|------|---------|--------|
| Sendblue | iMessage | `SENDBLUE_API_KEY`, `SENDBLUE_API_SECRET` | Default |
| Twilio | SMS/WhatsApp | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | |
| Telegram | Bot | `TELEGRAM_BOT_TOKEN` | @BotFather |
| Slack | Bot | `SLACK_BOT_TOKEN` | Composio supports |
| Discord | Bot | `DISCORD_BOT_TOKEN` | |

### Setting Chat Provider

```bash
# Use specific provider
export CHAT_PROVIDER=telegram

# In .env.local
CHAT_PROVIDER=twilio
```

## AI Providers

| Provider | Model | Env Vars | Notes |
|----------|-------|---------|--------|
| Anthropic | Claude | `ANTHROPIC_API_KEY` | Default |
| OpenAI | GPT-4o | `OPENAI_API_KEY` | |
| Gemini | Gemini | `GEMINI_API_KEY` | |
| Mistral | Mistral | `MISTRAL_API_KEY` | |

### Setting AI Provider

```bash
# Use specific provider
export AI_PROVIDER=openai
export OPENAI_MODEL=gpt-4o

# In .env.local
AI_PROVIDER=gemini
GEMINI_MODEL=gemini-2.0-flash
```

## Combining Providers

Mix and match chat + AI:

```bash
# Telegram + GPT-4
TELEGRAM_BOT_TOKEN=...
OPENAI_API_KEY=sk-...

# iMessage + Claude
SENDBLUE_API_KEY=...
ANTHROPIC_API_KEY=...
```