import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');

function read(file, fallback) {
  try {
    if (!fs.existsSync(DATA_FILE)) return fallback;
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))[file] ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value, other) {
  const current = fs.existsSync(DATA_FILE) ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) : {};
  fs.writeFileSync(DATA_FILE, JSON.stringify({ ...current, [key]: value, ...other }, null, 2));
}

export const readEvents = () => read('events', []);
export const readRsvps = () => read('rsvps', []);
export const writeEvents = (events) => write('events', events, {});
export const writeRsvps = (rsvps) => write('rsvps', rsvps, {});
