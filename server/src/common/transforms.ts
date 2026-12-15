import { Transform } from 'class-transformer';

/** "true"/"false" query strings -> booleans (anything else is left for the validator to reject) */
export const ToBoolean = () =>
  Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value));

/** "" or "   " -> null, so an empty optional form field clears the value instead of failing validation */
export const EmptyToNull = () =>
  Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : value));
