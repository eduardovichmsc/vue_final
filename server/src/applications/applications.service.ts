import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from '../auth/auth-user.js';
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from '../common/constants.js';
import { isUniqueViolation, toFilters } from '../common/list.js';
import { isExpired } from '../internships/internship.serializer.js';
import { InternshipsService } from '../internships/internships.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { applicationInclude, toApplicationDto } from './application.serializer.js';

export type StatusCounts = Record<'ALL' | ApplicationStatus, number>;

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly internships: InternshipsService,
    private readonly notifications: NotificationsService,
  ) {}

  /** The application and the employer's notification are saved together or not at all */
  async apply(user: AuthUser, internshipId: number, message: string) {
    const internship = await this.prisma.internship.findUnique({ where: { id: internshipId }, include: { company: true } });
    if (!internship) throw new NotFoundException('Internship not found');
    if (isExpired(internship.deadline)) throw new BadRequestException('Deadline has passed');
    try {
      const app = await this.prisma.$transaction(async (tx) => {
        const created = await tx.application.create({
          data: { internshipId, studentId: user.id, message },
          include: applicationInclude(user),
        });
        await this.notifications.notify(
          internship.company.ownerId,
          `${created.student.fullName} applied to ${internship.title}`,
          `/employer/internships/${internshipId}/applicants`,
          tx,
        );
        return created;
      });
      return toApplicationDto(app, user);
    } catch (e) {
      if (isUniqueViolation(e)) throw new ConflictException('Already applied');
      throw e;
    }
  }

  async mine(user: AuthUser, status?: ApplicationStatus) {
    const where = { studentId: user.id };
    const [apps, summary] = await Promise.all([
      this.prisma.application.findMany({
        where: { ...where, ...(status ? { status } : {}) },
        include: applicationInclude(user),
        orderBy: { createdAt: 'desc' },
      }),
      this.summary(where),
    ]);
    return { items: apps.map((a) => toApplicationDto(a, user)), ...summary };
  }

  async forInternship(user: AuthUser, internshipId: number, status?: ApplicationStatus) {
    const internship = await this.internships.assertOwner(user, internshipId);
    const where = { internshipId };
    const [apps, summary] = await Promise.all([
      this.prisma.application.findMany({
        where: { ...where, ...(status ? { status } : {}) },
        include: applicationInclude(user),
        orderBy: { createdAt: 'desc' },
      }),
      this.summary(where),
    ]);
    return {
      internship: { id: internship.id, title: internship.title },
      items: apps.map((a) => toApplicationDto(a, user)),
      ...summary,
    };
  }

  async setStatus(user: AuthUser, id: number, status: string, response?: string) {
    const app = await this.prisma.application.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('Application not found');
    await this.internships.assertOwner(user, app.internshipId);
    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.application.update({
        where: { id },
        data: { status, response: response?.trim() || null, decidedAt: new Date() },
        include: applicationInclude(user),
      });
      const verb = status === 'ACCEPTED' ? 'accepted' : 'rejected';
      await this.notifications.notify(
        row.studentId,
        `${row.internship.company.name} ${verb} your application to ${row.internship.title}`,
        '/student/applications',
        tx,
      );
      return row;
    });
    return toApplicationDto(updated, user);
  }

  /** Returns the student's new status counts and filters so the client does not recount */
  async withdraw(user: AuthUser, id: number) {
    const app = await this.prisma.application.findUnique({
      where: { id },
      include: { student: true, internship: { include: { company: true } } },
    });
    if (!app) throw new NotFoundException('Application not found');
    if (app.studentId !== user.id) throw new ForbiddenException('This is not your application');
    if (app.status !== 'PENDING') throw new BadRequestException('Only pending applications can be withdrawn');
    await this.prisma.$transaction(async (tx) => {
      await tx.application.delete({ where: { id } });
      await this.notifications.notify(
        app.internship.company.ownerId,
        `${app.student.fullName} withdrew the application to ${app.internship.title}`,
        `/employer/internships/${app.internshipId}/applicants`,
        tx,
      );
    });
    return this.summary({ studentId: user.id });
  }

  /** Counts per status plus ready filter options ("Accepted (2)") for the client */
  private async summary(where: Prisma.ApplicationWhereInput) {
    const counts = await this.counts(where);
    return { counts, filters: toFilters(counts, STATUS_LABELS) };
  }

  private async counts(where: Prisma.ApplicationWhereInput): Promise<StatusCounts> {
    const groups = await this.prisma.application.groupBy({ by: ['status'], where, _count: { _all: true } });
    const counts = { ALL: 0, ...Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0])) } as StatusCounts;
    for (const g of groups) {
      counts[g.status as ApplicationStatus] = g._count._all;
      counts.ALL += g._count._all;
    }
    return counts;
  }
}
