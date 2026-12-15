import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from '../auth/auth-user.js';
import { joinList } from '../common/list.js';
import { CreateInternshipDto } from './dto/create-internship.dto.js';
import { QueryInternshipsDto } from './dto/query-internships.dto.js';
import { UpdateInternshipDto } from './dto/update-internship.dto.js';
import { internshipInclude, toInternshipDto } from './internship.serializer.js';

const ORDER: Record<string, Prisma.InternshipOrderByWithRelationInput[]> = {
  newest: [{ createdAt: 'desc' }, { id: 'desc' }],
  deadline: [{ deadline: 'asc' }, { id: 'asc' }],
  salary: [{ salary: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
};


/** The internship closes at the end of the chosen day (server time) */
const endOfDay = (value: string) => {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
};

@Injectable()
export class InternshipsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: QueryInternshipsDto, viewer?: AuthUser) {
    const where: Prisma.InternshipWhereInput = {
      ...(query.city ? { city: query.city } : {}),
      ...(query.format ? { format: query.format } : {}),
      ...(query.field ? { field: query.field } : {}),
      ...(query.paid !== undefined ? { paid: query.paid } : {}),
      ...(query.onlyOpen ? { deadline: { gte: new Date() } } : {}),
      ...(query.search?.trim()
        ? {
            OR: [
              { title: { contains: query.search.trim() } },
              { description: { contains: query.search.trim() } },
              { company: { name: { contains: query.search.trim() } } },
            ],
          }
        : {}),
    };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.internship.count({ where }),
      this.prisma.internship.findMany({
        where,
        include: internshipInclude(viewer),
        orderBy: ORDER[query.sort ?? 'newest'],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
    ]);
    return {
      items: rows.map((r) => toInternshipDto(r, viewer)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async findOne(id: number, viewer?: AuthUser) {
    const row = await this.prisma.internship.findUnique({ where: { id }, include: internshipInclude(viewer) });
    if (!row) throw new NotFoundException('Internship not found');
    return toInternshipDto(row, viewer);
  }

  async mine(user: AuthUser) {
    const rows = await this.prisma.internship.findMany({
      where: { company: { ownerId: user.id } },
      include: internshipInclude(user),
      orderBy: ORDER.newest,
    });
    const items = rows.map((r) => toInternshipDto(r, user));
    const totals = {
      total: items.length,
      open: items.filter((i) => !i.isExpired).length,
      applicants: items.reduce((sum, i) => sum + i.applicationsCount, 0),
    };
    return { items, totals };
  }

  async create(user: AuthUser, dto: CreateInternshipDto) {
    const company = await this.prisma.company.findUnique({ where: { ownerId: user.id } });
    if (!company) throw new ForbiddenException('Only employers with a company can publish internships');
    const deadline = endOfDay(dto.deadline);
    if (deadline.getTime() < Date.now()) throw new BadRequestException('Deadline must be in the future');
    const row = await this.prisma.internship.create({
      data: {
        ...dto,
        requirements: joinList(dto.requirements, '\n'),
        salary: dto.paid ? dto.salary : null,
        deadline,
        companyId: company.id,
      },
      include: internshipInclude(user),
    });
    return toInternshipDto(row, user);
  }

  async update(user: AuthUser, id: number, dto: UpdateInternshipDto) {
    const existing = await this.assertOwner(user, id);
    const paid = dto.paid ?? existing.paid;
    const salary = dto.salary !== undefined ? dto.salary : existing.salary;
    if (paid && !salary) throw new BadRequestException('Salary is required for paid internships');
    if (dto.deadline && endOfDay(dto.deadline).getTime() < Date.now()) {
      throw new BadRequestException('Deadline must be in the future');
    }
    const { requirements, deadline, ...fields } = dto;
    const row = await this.prisma.internship.update({
      where: { id },
      data: {
        ...fields,
        ...(requirements ? { requirements: joinList(requirements, '\n') } : {}),
        ...(deadline ? { deadline: endOfDay(deadline) } : {}),
        paid,
        salary: paid ? salary : null,
      },
      include: internshipInclude(user),
    });
    return toInternshipDto(row, user);
  }

  async remove(user: AuthUser, id: number) {
    if (user.role === 'ADMIN') {
      await this.findExisting(id);
    } else {
      await this.assertOwner(user, id);
    }
    await this.prisma.internship.delete({ where: { id } });
  }

  /** Loads the internship and throws 403 unless it belongs to the employer's company. */
  async assertOwner(user: AuthUser, id: number) {
    const internship = await this.findExisting(id);
    if (internship.company.ownerId !== user.id) {
      throw new ForbiddenException('This internship belongs to another company');
    }
    return internship;
  }

  private async findExisting(id: number) {
    const internship = await this.prisma.internship.findUnique({ where: { id }, include: { company: true } });
    if (!internship) throw new NotFoundException('Internship not found');
    return internship;
  }
}
