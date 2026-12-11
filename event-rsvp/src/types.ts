export interface EventItem {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  location: string;
  capacity: number;
  yesCount: number;
  createdAt?: string;
}

export interface Rsvp {
  id: string;
  eventId: string;
  name: string;
  email: string;
  status: 'yes' | 'no';
  createdAt?: string;
}

export interface EventDetail extends EventItem {
  rsvps: Rsvp[];
}

export interface ApiError {
  error: string;
  fields?: Record<string, string>;
}
