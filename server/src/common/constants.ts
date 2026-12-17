export const ROLES = ['STUDENT', 'EMPLOYER', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];
export const REGISTER_ROLES = ['STUDENT', 'EMPLOYER'] as const;
export const ROLE_LABELS: Record<Role, string> = { STUDENT: 'Students', EMPLOYER: 'Employers', ADMIN: 'Admins' };

export const APPLICATION_STATUSES = ['PENDING', 'ACCEPTED', 'REJECTED'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const FORMATS = ['ONSITE', 'REMOTE', 'HYBRID'] as const;
export const FIELDS = ['IT', 'Design', 'Marketing', 'Finance', 'Data', 'HR', 'Sales'] as const;
export const SORTS = ['newest', 'deadline', 'salary'] as const;
export const CITIES = ['Almaty', 'Astana', 'Shymkent', 'Karaganda'] as const;

const option = (value: string, label = value) => ({ value, label });

export const FORMAT_LABELS: Record<string, string> = { ONSITE: 'On-site', REMOTE: 'Remote', HYBRID: 'Hybrid' };
export const STATUS_LABELS: Record<string, string> = { PENDING: 'Under review', ACCEPTED: 'Accepted', REJECTED: 'Rejected' };
export const INTERNSHIP_STATUS_LABELS = { OPEN: 'Open', CLOSED: 'Closed' } as const;

/** Ready answers the employer can start from when accepting or rejecting; [placeholders] are filled in by hand */
export const RESPONSE_TEMPLATES = {
  ACCEPTED: [
    {
      label: 'Invite to interview',
      text: 'Congratulations! We would like to invite you to an interview on [date] at [time], [address]. Please confirm by replying to [email].',
    },
    {
      label: 'Offer',
      text: 'Congratulations, you are accepted! The internship starts on [date]. We will send the details to your email.',
    },
  ],
  REJECTED: [
    {
      label: 'Polite rejection',
      text: 'Thank you for your interest! This time we chose another candidate. We encourage you to apply again next season.',
    },
    {
      label: 'Need more skills',
      text: 'Thank you for applying! For this role we need more practice with [skill]. Come back after a couple of pet projects.',
    },
  ],
};

/** Every select list of the client with its labels: the single source for both sides */
export const OPTIONS = {
  formats: FORMATS.map((f) => option(f, FORMAT_LABELS[f])),
  fields: FIELDS.map((f) => option(f)),
  cities: CITIES.map((c) => option(c)),
  sorts: [option('newest', 'Newest first'), option('deadline', 'Deadline soon'), option('salary', 'Highest salary')],
  statuses: APPLICATION_STATUSES.map((s) => option(s, STATUS_LABELS[s])),
  responseTemplates: RESPONSE_TEMPLATES,
};

export const CLOSING_SOON_DAYS = 7;
