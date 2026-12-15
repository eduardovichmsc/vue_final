import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { OptionalJwtGuard } from '../auth/optional-jwt.guard.js';
import { Auth } from '../auth/roles.decorator.js';
import { CreateInternshipDto } from './dto/create-internship.dto.js';
import { QueryInternshipsDto } from './dto/query-internships.dto.js';
import { UpdateInternshipDto } from './dto/update-internship.dto.js';
import { InternshipsService } from './internships.service.js';

@ApiTags('Internships')
@Controller('internships')
export class InternshipsController {
  constructor(private readonly internships: InternshipsService) {}

  @Get()
  @ApiOperation({ summary: 'Catalog: search, filters, sort and pagination. With a student token also returns applied / favorite / canApply' })
  @UseGuards(OptionalJwtGuard)
  list(@Query() query: QueryInternshipsDto, @CurrentUser() user?: AuthUser) {
    return this.internships.list(query, user);
  }

  // declared before :id so "mine" is not parsed as an id
  @Get('mine')
  @ApiOperation({ summary: "Employer's own internships with applicant counts and totals (all / open / applicants)" })
  @Auth('EMPLOYER')
  mine(@CurrentUser() user: AuthUser) {
    return this.internships.mine(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Internship details' })
  @UseGuards(OptionalJwtGuard)
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: AuthUser) {
    return this.internships.findOne(id, user);
  }

  @Post()
  @ApiOperation({ summary: 'Publish an internship (employer)' })
  @Auth('EMPLOYER')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateInternshipDto) {
    return this.internships.create(user, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit own internship' })
  @Auth('EMPLOYER')
  update(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateInternshipDto) {
    return this.internships.update(user, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete own internship (employer) or any internship (admin)' })
  @HttpCode(204)
  @Auth('EMPLOYER', 'ADMIN')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.internships.remove(user, id);
  }
}
