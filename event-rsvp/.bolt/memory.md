# Project memory

## Product intent & audience

- Event RSVP web app: event organizers manage events (CRUD); visitors RSVP yes/no with name + email per event.
- Runs fully locally: Express API + Vite/React frontend, JSON-file persistence (`server/data.json`). No Supabase/external services by explicit requirement.
- One-command dev (`npm run dev`) runs both server and frontend; Vite proxies API to backend.

## Brand personality & voice

- Friendly, plain-language microcopy ("Yes, I'll be there" / "No, I can't make it", "Who's going").
- Helpful inline validation messages over technical errors.

## Visual design & UX direction

- Clean, simple three-view structure: events list, create/edit event form, event detail + RSVP form.
- Teal accent used for RSVP progress bars (yes count vs. capacity); red for "Event full" status flags.
- Capacity surfaced as a visible progress bar on each event card; live count updates after RSVP.
- Friendly inline form validation (required fields, valid email, capacity must be whole number ≥ 1).
- Repeated RSVP with same email updates existing response instead of duplicating.

## Decisions, constraints & rationale

- RSVP capacity enforced server-side: block new yes RSVPs when full, show "Event full".
- Deleting an event cascades to its RSVPs.
- Data persists to `server/data.json` between runs within a server session.
- Express serves the API; frontend and backend run concurrently in dev.
- Minimal dependencies beyond template defaults (only express and one dev concurrency package added).

## Open questions & assumptions

- Single-user/local use assumed; no auth or multi-tenant organizer accounts.
- No email verification — attendees self-identify by email (used as RSVP identity key).
- No pagination or search on the events list; suitable for small event counts.
- Timezone handling for event date/time is browser-local; no explicit timezone storage confirmed.