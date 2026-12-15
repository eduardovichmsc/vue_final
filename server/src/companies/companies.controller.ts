import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Controller, Get, NotFoundException, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { OptionalJwtGuard } from '../auth/optional-jwt.guard.js';
import { internshipInclude, toInternshipDto } from '../internships/internship.serializer.js';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Company page with its internships' })
  @UseGuards(OptionalJwtGuard)
  async findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: AuthUser) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: {
        internships: { include: internshipInclude(user), orderBy: { createdAt: 'desc' } },
        owner: { select: { avatarUrl: true } },
      },
    });
    if (!company) throw new NotFoundException('Company not found');
    const { internships, owner, ownerId: _ownerId, ...rest } = company;
    const items = internships.map((i) => toInternshipDto(i, user));
    return { ...rest, logoUrl: owner.avatarUrl, openCount: items.filter((i) => !i.isExpired).length, internships: items };
  }
}
