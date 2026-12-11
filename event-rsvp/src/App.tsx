import { useEffect, useState } from 'react';
import { getEvent } from './api';
import type { EventItem } from './types';
import EventForm from './components/EventForm';
import EventList from './components/EventList';
import EventPage from './components/EventPage';

type View =
  | { name: 'list' }
  | { name: 'create' }
  | { name: 'edit'; eventId: string }
  | { name: 'detail'; eventId: string };

export default function App() {
  const [view, setView] = useState<View>({ name: 'list' });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-4">
          <button
            onClick={() => setView({ name: 'list' })}
            className="flex items-center gap-2 text-lg font-bold text-slate-900 hover:text-teal-700 transition-colors"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>
            RSVP
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        {view.name === 'list' && (
          <EventList
            onOpenEvent={(id) => setView({ name: 'detail', eventId: id })}
            onCreateEvent={() => setView({ name: 'create' })}
            onEditEvent={(id) => setView({ name: 'edit', eventId: id })}
          />
        )}
        {view.name === 'create' && (
          <EventForm onSaved={(id) => setView({ name: 'detail', eventId: id })} onCancel={() => setView({ name: 'list' })} />
        )}
        {view.name === 'edit' && (
          <EditWrapper eventId={view.eventId} onSaved={(id) => setView({ name: 'detail', eventId: id })} onCancel={() => setView({ name: 'list' })} />
        )}
        {view.name === 'detail' && (
          <EventPage
            eventId={view.eventId}
            onBack={() => setView({ name: 'list' })}
            onEdit={(id) => setView({ name: 'edit', eventId: id })}
          />
        )}
      </main>
    </div>
  );
}

function EditWrapper({ eventId, onSaved, onCancel }: { eventId: string; onSaved: (id: string) => void; onCancel: () => void }) {
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getEvent(eventId)
      .then(setEvent)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load event.'))
      .finally(() => setLoaded(true));
  }, [eventId]);

  if (!loaded) {
    return <p className="text-center text-slate-500 py-16">Loading…</p>;
  }
  if (error) return <p className="text-center text-rose-600 py-16">{error}</p>;
  if (!event) return <p className="text-center text-slate-500 py-16">Event not found.</p>;
  return <EventForm event={event} onSaved={onSaved} onCancel={onCancel} />;
}
