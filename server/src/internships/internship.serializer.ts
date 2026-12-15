import type { Prisma } from '../generated/prisma/client.js';
import type { AuthUser } from '../auth/auth-user.js';
import { splitList } from '../common/list.js';
import { CLOSING_SOON_DAYS, FORMAT_LABELS, INTERNSHIP_STATUS_LABELS } from '../common/constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Include clause that also loads the viewer's own application/favorite when the viewer is a student. */
export function internshipInclude(viewer?: AuthUser) {
  const studentId = viewer?.role === 'STUDENT' ? viewer.id : -1;
  return {
    company: { select: { id: true, name: true, city: true, industry: true, ownerId: true, owner: { select: { avatarUrl: true } } } },
    _count: { select: { applications: true } },
    applications: { where: { studentId }, select: { id: true } },
    favorites: { where: { studentId }, select: { studentId: true } },
  } satisfies Prisma.InternshipInclude;
}

export type InternshipWithRelations = Prisma.InternshipGetPayload<{
  include: ReturnType<typeof internshipInclude>;
}>;

export const isExpired = (deadline: Date) => deadline.getTime() < Date.now();

/** Whole days until the deadline by the server clock; 0 once it has passed */
export const daysLeft = (deadline: Date) => Math.max(0, Math.floor((deadline.getTime() - Date.now()) / DAY_MS));

/** "150 000 ₸ / month" or "Unpaid" */
export const salaryText = (paid: boolean, salary: number | null) =>
  paid && salary ? `${salary.toLocaleString('ru-RU')} ₸ / month` : 'Unpaid';

export function toInternshipDto(internship: InternshipWithRelations, viewer?: AuthUser) {
  const { _count, applications, favorites, requirements, companyId: _companyId, company, ...rest } = internship;
  const { owner, ownerId, ...companyFields } = company;
  const expired = isExpired(internship.deadline);
  const left = daysLeft(internship.deadline);
  const dto = {
    ...rest,
    company: { ...companyFields, logoUrl: owner.avatarUrl },
    requirements: splitList(requirements, '\n'),
    isExpired: expired,
    status: expired ? 'CLOSED' : 'OPEN',
    statusLabel: INTERNSHIP_STATUS_LABELS[expired ? 'CLOSED' : 'OPEN'],
    formatLabel: FORMAT_LABELS[internship.format] ?? internship.format,
    salaryText: salaryText(internship.paid, internship.salary),
    daysLeft: left,
    closingSoon: !expired && left <= CLOSING_SOON_DAYS,
    applicationsCount: _count.applications,
    canManage: viewer?.role === 'EMPLOYER' && ownerId === viewer.id,
  };
  if (viewer?.role !== 'STUDENT') return dto;

  const applied = applications.length > 0;
  const applyBlockedReason = expired ? 'Deadline has passed' : applied ? 'Already applied' : null;
  return {
    ...dto,
    applied,
    favorite: favorites.length > 0,
    canApply: applyBlockedReason === null,
    applyBlockedReason,
  };
}
