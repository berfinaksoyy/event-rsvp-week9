const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function validateEvent(body) {
  const fields = {};
  const { title, description, dateTime, location, capacity } = body ?? {};

  if (!title || !String(title).trim()) fields.title = 'Title is required.';
  if (!dateTime || !String(dateTime).trim()) {
    fields.dateTime = 'Date and time are required.';
  } else if (Number.isNaN(Date.parse(dateTime))) {
    fields.dateTime = 'Please enter a valid date and time.';
  }
  if (!location || !String(location).trim()) fields.location = 'Location is required.';
  if (capacity === undefined || capacity === null || capacity === '' || Number.isNaN(Number(capacity))) {
    fields.capacity = 'Capacity is required and must be a number.';
  } else if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
    fields.capacity = 'Capacity must be a whole number of at least 1.';
  }
  // description is optional
  if (description && String(description).length > 2000) fields.description = 'Description is too long (max 2000 characters).';

  return { valid: Object.keys(fields).length === 0, fields };
}
