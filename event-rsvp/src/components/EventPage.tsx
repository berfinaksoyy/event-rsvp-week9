import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, MapPin, Users, Pencil } from 'lucide-react';
import { getEvent, rsvp, RequestError } from '../api';
import type { EventDetail } from '../types';
import { ErrorBanner, SuccessBanner } from './EventList';

interface Props {
  eventId: string;
  onBack: () => void;
  onEdit: (id: string) => void;
}

export default function EventPage({ eventId, onBack, onEdit }: Props) {
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'yes' | 'no' | ''>('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    getEvent(eventId)
      .then((e) => {
        setEvent(e);
        setLoadError('');
      })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, [eventId]);

  useEffect(load, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!status) {
      setFields({ status: 'Please choose Yes or No.' });
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    setFields({});
    try {
      const res = await rsvp(eventId, { name: name.trim(), email: email.trim(), status });
      setEvent((prev) => (prev ? { ...prev, yesCount: res.yesCount } : prev));
      setSuccess(status === 'yes' ? "Thanks — you're going! See you there." : 'Your response has been saved.');
    } catch (err) {
      if (err instanceof RequestError) {
        setError(err.message);
        setFields(err.fields);
        load(); // refresh counts in case of race
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-center text-slate-500 py-16">Loading event…</p>;
  if (loadError || !event) return <ErrorBanner message={loadError || 'Event not found.'} />;

  const full = event.yesCount >= event.capacity;
  const going = event.rsvps.filter((r) => r.status === 'yes');

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-6 transition-colors">
        <ArrowLeft size={15} /> All events
      </button>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{event.title}</h1>
          <div className="mt-3 space-y-1.5 text-sm text-slate-600">
            <p className="flex items-center gap-2"><CalendarDays size={16} className="text-slate-400" /> {formatDate(event.dateTime)}</p>
            <p className="flex items-center gap-2"><MapPin size={16} className="text-slate-400" /> {event.location}</p>
          </div>
        </div>
        <button
          onClick={() => onEdit(event.id)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <Pencil size={13} /> Edit event
        </button>
      </div>

      {event.description && <p className="mt-5 text-slate-700 leading-relaxed whitespace-pre-line">{event.description}</p>}

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900"><Users size={17} className="text-teal-600" /> RSVP</h2>
          <span className={`text-sm font-semibold ${full ? 'text-rose-600' : 'text-slate-700'}`}>
            {full ? 'Event full' : `${event.yesCount} / ${event.capacity} going`}
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-6">
          <div
            className={`h-full rounded-full transition-all duration-300 ${full ? 'bg-rose-500' : 'bg-teal-500'}`}
            style={{ width: `${Math.min(100, (event.yesCount / event.capacity) * 100)}%` }}
          />
        </div>

        {full && (
          <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            This event has reached its capacity. You can still RSVP "No" or join the list if a spot opens.
          </div>
        )}

        {success && <div className="mb-5"><SuccessBanner message={success} /></div>}
        {error && <div className="mb-5"><ErrorBanner message={error} /></div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Your name *</label>
              <input
                className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
                  fields.name ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-teal-200 focus:border-teal-500'
                }`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
              />
              {fields.name && <p className="mt-1 text-xs text-rose-600">{fields.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email *</label>
              <input
                type="email"
                className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
                  fields.email ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-teal-200 focus:border-teal-500'
                }`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@example.com"
              />
              {fields.email && <p className="mt-1 text-xs text-rose-600">{fields.email}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Will you attend? *</label>
            <div className="flex gap-3">
              {(['yes', 'no'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setStatus(s); setFields((f) => ({ ...f, status: '' })); }}
                  className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-all ${
                    status === s
                      ? s === 'yes'
                        ? 'border-teal-600 bg-teal-50 text-teal-700 ring-2 ring-teal-200'
                        : 'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-200'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {s === 'yes' ? "Yes, I'll be there" : "No, I can't make it"}
                </button>
              ))}
            </div>
            {fields.status && <p className="mt-1 text-xs text-rose-600">{fields.status}</p>}
            {fields.form && <p className="mt-1 text-xs text-rose-600">{fields.form}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Send RSVP'}
          </button>
        </form>
      </div>

      {going.length > 0 && (
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">Who's going ({going.length})</h3>
          <ul className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-sm">
            {going.map((r) => (
              <li key={r.id} className="px-5 py-3 text-sm text-slate-700 flex justify-between items-center">
                <span className="font-medium">{r.name}</span>
                <span className="text-slate-400 text-xs">{r.email}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
