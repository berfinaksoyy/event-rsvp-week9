# Event RSVP

A small Event RSVP web app generated with bolt.new and then fixed by hand and with an AI agent.
Create, edit and delete events, and let visitors RSVP yes/no. "Yes" RSVPs are blocked when an event is full.

## Prerequisites
- Node.js 18 or newer (tested with Node 24.14 and npm 11.9)
- No database or external service is needed. Data is stored in a local JSON file.

## Install
```bash
cd event-rsvp
npm install
```

## Run
```bash
npm run dev
```
This starts two processes together:
- the API server (Express) on http://localhost:3001
- the frontend (Vite + React) on http://localhost:5173 (open this one)

Stop it with `Control + C`.

Other scripts: `npm run typecheck`, `npm run build`, `npm run lint`.

## Environment variables (optional)
| Variable | Default | Meaning |
|----------|---------|---------|
| `PORT` | `3001` | API server port. If you change it, also change the `/api` proxy in `vite.config.ts`. |
| `DATA_FILE` | `server/data.json` | Where events and RSVPs are saved. It is created automatically. |

To start with empty data, stop the app and delete `server/data.json`.

## Features
- Create, view, edit and delete events (title, description, date/time, location, capacity)
- RSVP yes/no with name and email. The same email on the same event updates the old answer.
- Capacity limit: when it is full, new "yes" RSVPs are blocked and "Event full" is shown
- Yes count vs. capacity on the list and on each event page
- Validation with friendly error messages
