import { Transform } from 'class-transformer';

/** "true"/"false" query strings -> booleans, "" -> no value (anything else is left for the validator to reject) */
export const ToBoolean = () =>
  Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value === '' ? undefined : value,
  );

/** "" or "   " -> null, so an empty optional form field clears the value instead of failing validation */
export const EmptyToNull = () =>
  Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : value));

/** "" -> undefined, so an empty filter of a query string means "no filter" */
export const EmptyToUndefined = () => Transform(({ value }) => (value === '' ? undefined : value));

/** Trims a string or every string of an array */
export const Trim = () =>
  Transform(({ value }) => {
    if (typeof value === 'string') return value.trim();
    if (Array.isArray(value)) return value.map((v) => (typeof v === 'string' ? v.trim() : v));
    return value;
  });
