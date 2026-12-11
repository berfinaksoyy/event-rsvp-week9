# Week 9 Writeup: The Software Factory (Generate & Critique)

**Student:** Berfin Aksoy
**Repo:** https://github.com/berfinaksoyy/event-rsvp-week9
**App:** `event-rsvp/` (generated with bolt.new, then evaluated and fixed)

## 1. Prompt and iterations

I used the course `starter/PROMPT.md`. The assignment says to adapt the wording, so I changed only the **Tech** part, because I wanted the app to run on my computer without making a Supabase account:

```
Build a small Event RSVP web app.

Entities
- Event: title, description, date/time, location, capacity (integer).
- RSVP: attendee name, email, status (yes / no), linked to an event.

Features
- Create, view, edit, and delete events (CRUD).
- On an event page, a visitor can RSVP yes or no with their name and email.
- Enforce capacity: block new yes RSVPs once the event is full; show "Event full".
- Show a live count of yes RSVPs vs. capacity on each event.
- Basic validation (required fields, valid email) and friendly error messages.

Tech
- Node.js + Express backend with a React (Vite) frontend.
- Persistent storage in a local JSON file on the server. Do NOT use Supabase or any external service, so it runs locally with just npm install and npm run dev.
- A clean, simple UI that surfaces: list of events, event detail + RSVP form, and a "create event" form.

Deliverable
- A running app with clear instructions to run it locally.
```

**Iterations in Bolt: 1.** Bolt made a 4-step plan (Express + JSON storage, list and forms, event page with RSVP, dev script and README) and finished in about 2 minutes. It said: *"I verified the whole flow end to end."* I exported this version without changes (first commit in this repo) and then tested it myself. I fixed the problems after the export (not by re-prompting Bolt), so every change is visible in the git history.

## 2. Issues I found and how I fixed them

### Issue 1: `npm run dev` does not start at all (fixed by hand)
- **What I saw:** Bolt's preview said "No preview available". On my Mac, `npm run dev` failed immediately with `sh: -c: line 1: syntax error: unexpected end of file` (`evidence/01-npm-run-dev-before.txt`).
- **Cause:** in `package.json`, the dev script had an unclosed quote: `"concurrently -k \"node server/index.mjs\" \"vite"`.
- **Fix (by hand, one character):**
```diff
-"dev": "concurrently -k \"node server/index.mjs\" \"vite",
+"dev": "concurrently -k \"node server/index.mjs\" \"vite\"",
```
- **Result:** both the API (port 3001) and Vite (port 5173) start (`evidence/02-npm-run-dev-after.txt`). This was the most surprising bug, because Bolt said it had verified everything, but the main run command in its own README did not work.

### Issue 2: editing an event moves its time 3 hours earlier (fixed with the agy AI agent)
- **What I found:** the edit form showed `event.dateTime.slice(0, 16)`, which is the **UTC** time, but on save the form reads it as **local** time. In Turkey (UTC+3), an event at 19:00 became 16:00 after one edit, then 13:00, then 10:00 (`evidence/04-timezone-shift-before.txt`). Nobody would notice this in a quick demo.
- **Fix:** I asked the Antigravity CLI (`agy`) to add `src/datetime.ts` with `toLocalInputValue()`, which converts the stored ISO time to local time for the form. It also stopped the form from crashing with a generic error when the date is empty (`evidence/05-agy-fix-timezone.txt`).
```diff
-    dateTime: event?.dateTime ? event.dateTime.slice(0, 16) : '',
+    dateTime: event?.dateTime ? toLocalInputValue(event.dateTime) : '',
...
-        dateTime: new Date(form.dateTime).toISOString(),
+        dateTime: form.dateTime ? new Date(form.dateTime).toISOString() : '',
```
- **Result:** after 3 edits the time stays 19:00 (`evidence/07-timezone-after.txt`). `npm run typecheck` and `npm run build` pass.

### Issue 3: the server saves any data the client sends, including a new `id` (security, fixed with agy)
- **What I found:** `POST` and `PUT /api/events` copied the whole request body into the event with `...req.body`. With `curl`, I could save fake fields like `"isAdmin": true` and `"yesCount": 999`. With `PUT`, I could change the event's `id` to `"hijacked"`, and then the original event link returned **"Event not found"** and its RSVPs were no longer connected to it. The server also accepted `"not-a-date"` as a date (`evidence/03-mass-assignment-before.txt`).
- **Fix:** I asked agy to build the event only from the allowed fields and to validate the date (`evidence/06-agy-fix-mass-assignment.txt`):
```diff
-    ...req.body,
-    capacity: Math.floor(req.body.capacity),
+    ...pickEventFields(req.body),   // only title, description, dateTime, location, capacity
...
-  Object.assign(event, { ...req.body, capacity: Math.floor(req.body.capacity) });
+  Object.assign(event, fieldsData);
```
```diff
-  if (!dateTime) fields.dateTime = 'Date and time are required.';
+  if (!dateTime || !String(dateTime).trim()) {
+    fields.dateTime = 'Date and time are required.';
+  } else if (Number.isNaN(Date.parse(dateTime))) {
+    fields.dateTime = 'Please enter a valid date and time.';
+  }
```
- **Result:** `"not-a-date"` now returns *"Please enter a valid date and time."*, `isAdmin` and `yesCount` are not saved, and the `id` cannot be changed, so the event still opens after the PUT (`evidence/08-mass-assignment-after.txt`).

### What Bolt got right
The UI was clean, the capacity check worked (including changing an RSVP from "no" to "yes" when the event is full), the same email updates an old RSVP instead of adding a new one, and deleting an event also deletes its RSVPs.

## 3. What I learned

Generating the app was very fast: Bolt built a full working-looking app with a backend, a frontend and validation in about 2 minutes, which would take me hours by hand. But I learned that I should not trust what the AI says about its own work. Bolt said it had verified everything end to end, and still `npm run dev` did not even start, so I always need to run and test the code myself. If this app had to improve itself with very little human input, I think security would break first, because problems like saving any data the client sends (`isAdmin`, changing the `id`) do not show up in the UI and an AI could easily add more of them without anyone noticing. The guardrail I would add is human approval: a person should review every change before it is accepted and deployed.
