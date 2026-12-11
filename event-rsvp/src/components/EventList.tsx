import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Users, Plus, Pencil, Trash2, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { listEvents, deleteEvent } from '../api';
import type { EventItem } from '../types';

interface Props {
  onOpenEvent: (id: string) => void;
  onCreateEvent: () => void;
  onEditEvent: (id: string) => void;
}

export default function EventList({ onOpenEvent, onCreateEvent, onEditEvent }: Props) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    listEvents()
      .then(setEvents)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm('Delete this event? All its RSVPs will be removed too.')) return;
    setDeleting(id);
    try {
      await deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete event.');
    } finally {
      setDeleting(null);
    }
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  if (loading) return <p className="text-center text-slate-500 py-16">Loading events…</p>;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Events</h1>
          <p className="text-slate-500 mt-1">Browse events and RSVP to the ones you'd like to attend.</p>
        </div>
        <button
          onClick={onCreateEvent}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors"
        >
          <Plus size={16} /> Create event
        </button>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <CalendarDays className="mx-auto text-slate-300 mb-3" size={40} />
          <p className="text-slate-500">No events yet. Create the first one!</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {events.map((e) => {
            const full = e.yesCount >= e.capacity;
            const pct = Math.min(100, Math.round((e.yesCount / e.capacity) * 100));
            return (
              <li
                key={e.id}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-teal-300 transition-all cursor-pointer flex flex-col"
                onClick={() => onOpenEvent(e.id)}
              >
                <h2 className="text-lg font-semibold text-slate-900 group-hover:text-teal-700 transition-colors">{e.title}</h2>
                <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                  <p className="flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" /> {formatDate(e.dateTime)}</p>
                  <p className="flex items-center gap-2"><MapPin size={15} className="text-slate-400" /> {e.location}</p>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                    <span className={full ? 'text-rose-600 flex items-center gap-1' : 'text-slate-600 flex items-center gap-1'}>
                      {full ? <XCircle size={14} /> : <Users size={14} />}
                      {full ? 'Event full' : `${e.yesCount} going`}
                    </span>
                    <span className="text-slate-500">{e.yesCount} / {e.capacity}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${full ? 'bg-rose-500' : 'bg-teal-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2 justify-end" onClick={(ev) => ev.stopPropagation()}>
                  <button
                    onClick={() => onEditEvent(e.id)}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(e.id)}
                    disabled={deleting === e.id}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={13} /> {deleting === e.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      <AlertCircle size={16} /> {message}
    </div>
  );
}

export function SuccessBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
      <CheckCircle2 size={16} /> {message}
    </div>
  );
}
