import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BadRequestException, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Query } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { ROLE_LABELS, ROLES, type Role } from '../common/constants.js';
import { toFilters } from '../common/list.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Auth } from '../auth/roles.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toUserDto } from '../users/user.serializer.js';

@ApiTags('Admin')
@Controller('admin')
@Auth('ADMIN')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('users')
  @ApiOperation({ summary: 'Users with activity counters; filter by role, search by name or email, paginated (admin). A page past the end returns the last page.' })
  async users(@Query() query: QueryUsersDto) {
    const { search } = query;
    const base: Prisma.UserWhereInput = search
      ? { OR: [{ fullName: { contains: search } }, { email: { contains: search.toLowerCase() } }] }
      : {};
    const where: Prisma.UserWhereInput = { ...base, ...(query.role ? { role: query.role } : {}) };
    const total = await this.prisma.user.count({ where });
    const page = Math.min(query.page, Math.max(1, Math.ceil(total / query.limit)));
    const [users, groups] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        include: {
          studentProfile: true,
          company: { include: { _count: { select: { internships: true } } } },
          _count: { select: { applications: true } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.user.groupBy({ by: ['role'], where: base, _count: { _all: true }, orderBy: { role: 'asc' } }),
    ]);
    const counts = { ALL: 0, ...Object.fromEntries(ROLES.map((r) => [r, 0])) } as Record<'ALL' | Role, number>;
    for (const g of groups) {
      const n = (g._count as { _all: number })._all;
      counts[g.role as Role] = n;
      counts.ALL += n;
    }
    return {
      items: users.map((u) => ({
        ...toUserDto(u),
        internshipsCount: u.company?._count.internships ?? 0,
        applicationsCount: u._count.applications,
      })),
      total,
      page,
      limit: query.limit,
      counts,
      filters: toFilters(counts, ROLE_LABELS),
    };
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete a user and all their data (admin, not self)' })
  @HttpCode(204)
  async deleteUser(@CurrentUser() me: AuthUser, @Param('id', ParseIntPipe) id: number) {
    if (id === me.id) throw new BadRequestException('You cannot delete your own account');
    const exists = await this.prisma.user.count({ where: { id } });
    if (!exists) throw new NotFoundException('User not found');
    // company, internships, and applications go with it (ON DELETE CASCADE)
    await this.prisma.user.delete({ where: { id } });
  }
}
