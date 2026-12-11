import type { ApiError, EventDetail, EventItem } from './types';

export class RequestError extends Error {
  fields: Record<string, string>;
  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.fields = fields;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = data as ApiError;
    throw new RequestError(err.error || 'Something went wrong. Please try again.', err.fields);
  }
  return data as T;
}

export const listEvents = () => request<EventItem[]>('/api/events');
export const getEvent = (id: string) => request<EventDetail>(`/api/events/${id}`);
export const createEvent = (body: Omit<EventItem, 'id' | 'yesCount'>) =>
  request<EventItem>('/api/events', { method: 'POST', body: JSON.stringify(body) });
export const updateEvent = (id: string, body: Omit<EventItem, 'id' | 'yesCount'>) =>
  request<EventItem>(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteEvent = (id: string) => request<{ ok: true }>(`/api/events/${id}`, { method: 'DELETE' });
export const rsvp = (eventId: string, body: { name: string; email: string; status: 'yes' | 'no' }) =>
  request<{ ok: true; yesCount: number }>(`/api/events/${eventId}/rsvps`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
