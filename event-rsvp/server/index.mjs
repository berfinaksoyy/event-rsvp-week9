import express from 'express';
import { readEvents, readRsvps, writeEvents, writeRsvps } from './store.mjs';
import { validateEvent } from './validate.mjs';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

const ok = (res, data, status = 200) => res.status(status).json(data);
const fail = (res, status, message, fields) => res.status(status).json({ error: message, fields });

// ---- Events ----

app.get('/api/events', (req, res) => {
  const events = readEvents();
  const rsvps = readRsvps();
  const counts = rsvpCounts(rsvps);
  const list = events.map((e) => ({ ...e, yesCount: counts[e.id]?.yes ?? 0 }));
  ok(res, list);
});

app.get('/api/events/:id', (req, res) => {
  const event = readEvents().find((e) => e.id === req.params.id);
  if (!event) return fail(res, 404, 'Event not found.');
  const rsvps = readRsvps();
  const counts = rsvpCounts(rsvps);
  ok(res, { ...event, yesCount: counts[event.id]?.yes ?? 0, rsvps: rsvps.filter((r) => r.eventId === event.id) });
});

app.post('/api/events', (req, res) => {
  const { valid, fields } = validateEvent(req.body);
  if (!valid) return fail(res, 400, 'Please fix the highlighted fields.', fields);
  const events = readEvents();
  const event = {
    id: crypto.randomUUID(),
    ...pickEventFields(req.body),
    createdAt: new Date().toISOString(),
  };
  events.push(event);
  writeEvents(events);
  ok(res, event, 201);
});

app.put('/api/events/:id', (req, res) => {
  const events = readEvents();
  const event = events.find((e) => e.id === req.params.id);
  if (!event) return fail(res, 404, 'Event not found.');

  const { valid, fields } = validateEvent(req.body);
  if (!valid) return fail(res, 400, 'Please fix the highlighted fields.', fields);

  const rsvps = readRsvps();
  const counts = rsvpCounts(rsvps);
  const yesCount = counts[event.id]?.yes ?? 0;
  const fieldsData = pickEventFields(req.body);
  if (fieldsData.capacity < yesCount) {
    return fail(res, 400, 'Capacity cannot be less than the current number of yes RSVPs.', {
      capacity: `Capacity cannot be lower than the current yes count (${yesCount}).`,
    });
  }

  Object.assign(event, fieldsData);
  writeEvents(events);
  ok(res, { ...event, yesCount });
});

app.delete('/api/events/:id', (req, res) => {
  const events = readEvents();
  const idx = events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return fail(res, 404, 'Event not found.');
  events.splice(idx, 1);
  writeEvents(events);
  // remove RSVPs for this event
  const rsvps = readRsvps().filter((r) => r.eventId !== req.params.id);
  writeRsvps(rsvps);
  ok(res, { ok: true });
});

// ---- RSVPs ----

app.post('/api/events/:id/rsvps', (req, res) => {
  const event = readEvents().find((e) => e.id === req.params.id);
  if (!event) return fail(res, 404, 'Event not found.');

  const { name, email, status } = req.body ?? {};
  const fields = {};
  if (!name || !String(name).trim()) fields.name = 'Name is required.';
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) fields.email = 'Please enter a valid email address.';
  if (status !== 'yes' && status !== 'no') fields.status = 'Please choose Yes or No.';
  if (Object.keys(fields).length) return fail(res, 400, 'Please fix the highlighted fields.', fields);

  const rsvps = readRsvps();
  const existing = rsvps.find(
    (r) => r.eventId === event.id && r.email.toLowerCase() === email.toLowerCase(),
  );

  if (status === 'yes') {
    const counts = rsvpCounts(rsvps);
    const yesCount = counts[event.id]?.yes ?? 0;
    const isChangeToYes = existing && existing.status === 'no';
    if (yesCount >= event.capacity && (!existing || isChangeToYes)) {
      return fail(res, 409, 'Event full', { form: 'Event full — this event has reached its capacity.' });
    }
  }

  if (existing) {
    existing.name = name.trim();
    existing.status = status;
  } else {
    rsvps.push({ id: crypto.randomUUID(), eventId: event.id, name: name.trim(), email, status, createdAt: new Date().toISOString() });
  }
  writeRsvps(rsvps);

  const counts = rsvpCounts(rsvps);
  ok(res, { ok: true, yesCount: counts[event.id]?.yes ?? 0 });
});

// ---- Helpers ----

function pickEventFields(body) {
  const { title, description, dateTime, location, capacity } = body ?? {};
  return {
    title: String(title).trim(),
    description: String(description ?? '').trim(),
    dateTime: String(dateTime).trim(),
    location: String(location).trim(),
    capacity: Math.floor(Number(capacity)),
  };
}

function rsvpCounts(rsvps) {
  return rsvps.reduce((acc, r) => {
    if (r.status === 'yes') acc[r.eventId] = { ...(acc[r.eventId] ?? { yes: 0 }), yes: (acc[r.eventId]?.yes ?? 0) + 1 };
    return acc;
  }, {});
}

app.listen(PORT, () => console.log(`API server running on http://localhost:${PORT}`));
