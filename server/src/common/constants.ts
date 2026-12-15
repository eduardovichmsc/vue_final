export const ROLES = ['STUDENT', 'EMPLOYER', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];
export const REGISTER_ROLES = ['STUDENT', 'EMPLOYER'] as const;

export const APPLICATION_STATUSES = ['PENDING', 'ACCEPTED', 'REJECTED'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const FORMATS = ['ONSITE', 'REMOTE', 'HYBRID'] as const;
export const FIELDS = ['IT', 'Design', 'Marketing', 'Finance', 'Data', 'HR', 'Sales'] as const;
export const SORTS = ['newest', 'deadline', 'salary'] as const;
export const CITIES = ['Almaty', 'Astana', 'Shymkent', 'Karaganda'] as const;

const option = (value: string, label = value) => ({ value, label });

/** Every select list of the client with its labels: the single source for both sides */
export const OPTIONS = {
  formats: [option('ONSITE', 'On-site'), option('REMOTE', 'Remote'), option('HYBRID', 'Hybrid')],
  fields: FIELDS.map((f) => option(f)),
  cities: CITIES.map((c) => option(c)),
  sorts: [option('newest', 'Newest first'), option('deadline', 'Deadline soon'), option('salary', 'Highest salary')],
  statuses: [option('PENDING', 'Under review'), option('ACCEPTED', 'Accepted'), option('REJECTED', 'Rejected')],
};

export const CLOSING_SOON_DAYS = 7;
