import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('Stats')
@Controller('stats')
export class StatsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Counters for the home page, also as ready { label, value } items' })
  async stats() {
    const [internships, openInternships, companies, students, applications] = await Promise.all([
      this.prisma.internship.count(),
      this.prisma.internship.count({ where: { deadline: { gte: new Date() } } }),
      this.prisma.company.count(),
      this.prisma.user.count({ where: { role: 'STUDENT' } }),
      this.prisma.application.count(),
    ]);
    return {
      internships,
      openInternships,
      companies,
      students,
      applications,
      items: [
        { label: 'Open internships', value: openInternships },
        { label: 'Companies', value: companies },
        { label: 'Students', value: students },
        { label: 'Applications sent', value: applications },
      ],
    };
  }
}
