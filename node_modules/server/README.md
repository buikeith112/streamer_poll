# Server (Backend Poll Engine)

## Run Locally

```bash
npm install
npm run dev
```

Server runs on `http://localhost:4000` by default.

## Twitch Chat Bot (optional)

Set these environment variables to enable chat voting:

- `TWITCH_BOT_ENABLED=true`
- `TWITCH_CHANNEL=<channel_name>`
- `TWITCH_BOT_USERNAME=<bot_username>`
- `TWITCH_BOT_OAUTH=oauth:xxxxxxxx`

When enabled, users can vote from Twitch chat using `!vote 1`, `!vote 2`, etc.

## API

### Create poll

`POST /api/poll/create`

```json
{
  "question": "What should I do this turn?",
  "options": ["Level Up", "Roll Down", "Econ"],
  "durationSeconds": 8
}
```

### Start poll

`POST /api/poll/start`

### Register vote (for local testing)

`POST /api/poll/vote`

```json
{
  "username": "viewer123",
  "optionId": 2
}
```

### End poll

`POST /api/poll/end`

### Reset poll

`POST /api/poll/reset`

### Current poll

`GET /api/poll`
