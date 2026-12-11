import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { createEvent, updateEvent, RequestError } from '../api';
import { toLocalInputValue } from '../datetime';
import type { EventItem } from '../types';

interface Props {
  event?: EventItem;
  onSaved: (id: string) => void;
  onCancel: () => void;
}

export default function EventForm({ event, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    title: event?.title ?? '',
    description: event?.description ?? '',
    dateTime: event?.dateTime ? toLocalInputValue(event.dateTime) : '',
    location: event?.location ?? '',
    capacity: event?.capacity.toString() ?? '',
  });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFields({});
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        dateTime: form.dateTime ? new Date(form.dateTime).toISOString() : '',
        location: form.location.trim(),
        capacity: Number(form.capacity),
      };
      const saved = event ? await updateEvent(event.id, payload) : await createEvent(payload);
      onSaved(saved.id);
    } catch (err) {
      if (err instanceof RequestError) {
        setError(err.message);
        setFields(err.fields);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  }

  const inputCls = (bad?: string) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:ring-2 ${
      bad ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/30' : 'border-slate-300 focus:ring-teal-200 focus:border-teal-500'
    }`;

  return (
    <div className="max-w-xl mx-auto">
      <button onClick={onCancel} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-6 transition-colors">
        <ArrowLeft size={15} /> Back
      </button>
      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{event ? 'Edit event' : 'Create event'}</h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">Fields marked with an asterisk are required.</p>

      {error && (
        <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Title *</label>
          <input className={inputCls(fields.title)} value={form.title} onChange={set('title')} placeholder="e.g. Spring Meetup" />
          {fields.title && <p className="mt-1 text-xs text-rose-600">{fields.title}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea className={inputCls(fields.description)} value={form.description} onChange={set('description')} rows={3} placeholder="What's this event about? (optional)" />
          {fields.description && <p className="mt-1 text-xs text-rose-600">{fields.description}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date &amp; time *</label>
            <input type="datetime-local" className={inputCls(fields.dateTime)} value={form.dateTime} onChange={set('dateTime')} />
            {fields.dateTime && <p className="mt-1 text-xs text-rose-600">{fields.dateTime}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Capacity *</label>
            <input type="number" min={1} step={1} className={inputCls(fields.capacity)} value={form.capacity} onChange={set('capacity')} placeholder="e.g. 50" />
            {fields.capacity && <p className="mt-1 text-xs text-rose-600">{fields.capacity}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Location *</label>
          <input className={inputCls(fields.location)} value={form.location} onChange={set('location')} placeholder="e.g. Community Hall, Main St" />
          {fields.location && <p className="mt-1 text-xs text-rose-600">{fields.location}</p>}
        </div>

        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors disabled:opacity-60">
            {saving ? 'Saving…' : event ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </div>
  );
}
