# Event RSVP

A small event RSVP app: create and manage events, and let visitors RSVP yes/no with capacity enforcement. Data is stored in a local JSON file — no external services.

## Run locally

```bash
npm install
npm run dev
```

This starts both the API server (port 3001) and the frontend. Open the URL Vite prints (usually http://localhost:5173).

Data is saved to `server/data.json` (created automatically on first run).

## Features

- Create, view, edit, and delete events (title, description, date/time, location, capacity)
- RSVP yes/no with name and email on each event page
- Capacity enforcement: once yes RSVPs reach capacity, new yes RSVPs are blocked and the event shows "Event full"
- Live yes-count vs. capacity on the list and event pages
- Validation with friendly inline error messages
- RSVPing again with the same email on the same event updates the existing response
