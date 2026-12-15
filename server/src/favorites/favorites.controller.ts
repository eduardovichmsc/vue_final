import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Auth } from '../auth/roles.decorator.js';
import { internshipInclude, toInternshipDto } from '../internships/internship.serializer.js';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('Favorites')
@Controller('favorites')
@Auth('STUDENT')
export class FavoritesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Saved internships of the student' })
  async list(@CurrentUser() user: AuthUser) {
    const favorites = await this.prisma.favorite.findMany({
      where: { studentId: user.id },
      include: { internship: { include: internshipInclude(user) } },
      orderBy: { createdAt: 'desc' },
    });
    return favorites.map((f) => toInternshipDto(f.internship, user));
  }

  @Post(':internshipId')
  @ApiOperation({ summary: 'Save an internship; returns the internship with favorite: true' })
  async add(@CurrentUser() user: AuthUser, @Param('internshipId', ParseIntPipe) internshipId: number) {
    await this.assertExists(internshipId);
    const key = { studentId: user.id, internshipId };
    await this.prisma.favorite.upsert({ where: { studentId_internshipId: key }, create: key, update: {} });
    return this.internship(user, internshipId);
  }

  @Delete(':internshipId')
  @ApiOperation({ summary: 'Remove an internship from saved; returns the internship with favorite: false' })
  async remove(@CurrentUser() user: AuthUser, @Param('internshipId', ParseIntPipe) internshipId: number) {
    await this.assertExists(internshipId);
    await this.prisma.favorite.deleteMany({ where: { studentId: user.id, internshipId } });
    return this.internship(user, internshipId);
  }

  private async assertExists(id: number) {
    if (!(await this.prisma.internship.count({ where: { id } }))) throw new NotFoundException('Internship not found');
  }

  private async internship(user: AuthUser, id: number) {
    const row = await this.prisma.internship.findUniqueOrThrow({ where: { id }, include: internshipInclude(user) });
    return toInternshipDto(row, user);
  }
}
