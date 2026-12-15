import type { Prisma } from '../generated/prisma/client.js';
import type { AuthUser } from '../auth/auth-user.js';
import { internshipInclude, toInternshipDto } from '../internships/internship.serializer.js';
import { toUserDto, USER_INCLUDE } from '../users/user.serializer.js';
import { STATUS_LABELS } from '../common/constants.js';

export function applicationInclude(viewer: AuthUser) {
  return {
    internship: { include: internshipInclude(viewer) },
    student: { include: USER_INCLUDE },
  } satisfies Prisma.ApplicationInclude;
}

type ApplicationWithRelations = Prisma.ApplicationGetPayload<{ include: ReturnType<typeof applicationInclude> }>;

/** The student's profile is only sent to employers; students see the internship side. */
export function toApplicationDto(app: ApplicationWithRelations, viewer: AuthUser) {
  const base = {
    id: app.id,
    status: app.status,
    statusLabel: STATUS_LABELS[app.status] ?? app.status,
    message: app.message,
    response: app.response,
    decidedAt: app.decidedAt,
    createdAt: app.createdAt,
    internship: toInternshipDto(app.internship, viewer),
  };
  if (viewer.role === 'STUDENT') return base;
  const { id, fullName, email, avatarUrl, studentProfile } = toUserDto(app.student);
  return { ...base, student: { id, fullName, email, avatarUrl, studentProfile } };
}
