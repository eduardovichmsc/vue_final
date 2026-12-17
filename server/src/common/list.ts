/** "a, b,,c" -> ["a","b","c"] */
export const splitList = (value: string | null | undefined, sep: string | RegExp = ','): string[] =>
  (value ?? '')
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);

export const joinList = (items: string[] | undefined, sep = ','): string =>
  (items ?? []).map((s) => s.trim()).filter(Boolean).join(sep);

/** Prisma unique-constraint violation */
export const isUniqueViolation = (e: unknown): boolean =>
  typeof e === 'object' && e !== null && (e as { code?: string }).code === 'P2002';

/** Ready options for a filter bar: "All (5)", "Under review (2)", ... with the counts the server already has */
export const toFilters = (counts: Record<string, number>, labels: Record<string, string>) =>
  [['ALL', 'All'], ...Object.entries(labels)].map(([value, label]) => ({
    value,
    label: `${label} (${counts[value] ?? 0})`,
    count: counts[value] ?? 0,
  }));
