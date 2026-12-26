// The app uses these to help people fill in a form, and the server to refuse anything else.
export const MIN_PASSWORD_LENGTH = 8;

// True when "value" looks like "format", where each # is a digit. No format accepts anything.
export const matchesFormat = (value, format) =>
  !format ||
  (value.length === format.length &&
    [...format].every((character, i) =>
      character === "#" ? /\d/.test(value[i]) : character === value[i]
    ));

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// True for a real date written as YYYY-MM-DD.
export const isDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
};

// True for a day after today. "Today" is the date in the time zone that is furthest ahead, so
// nobody is refused because the server's clock is in another zone.
export const isFutureDate = (value) =>
  value > new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);

// True when every field in a form has something other than spaces in it.
export const isComplete = (values) => Object.values(values).every((value) => value.trim() !== "");
