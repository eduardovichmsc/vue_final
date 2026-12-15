import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Auth } from '../auth/roles.decorator.js';
import { ApplicationsService } from './applications.service.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { StatusFilterDto } from './dto/status-filter.dto.js';

@ApiTags('Applications')
@Controller()
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Post('internships/:id/applications')
  @ApiOperation({ summary: 'Apply to an internship (once, before the deadline)' })
  @Auth('STUDENT')
  apply(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() dto: CreateApplicationDto) {
    return this.applications.apply(user, id, dto.message);
  }

  @Get('internships/:id/applications')
  @ApiOperation({ summary: 'Applicants of own internship with counts per status; ?status= filters the list (employer)' })
  @Auth('EMPLOYER')
  forInternship(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Query() query: StatusFilterDto) {
    return this.applications.forInternship(user, id, query.status);
  }

  @Get('applications/mine')
  @ApiOperation({ summary: "Student's applications with counts per status; ?status= filters the list" })
  @Auth('STUDENT')
  mine(@CurrentUser() user: AuthUser, @Query() query: StatusFilterDto) {
    return this.applications.mine(user, query.status);
  }

  @Patch('applications/:id/status')
  @ApiOperation({ summary: 'Accept or reject an application with an optional message to the student (employer, owner)' })
  @Auth('EMPLOYER')
  setStatus(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatusDto) {
    return this.applications.setStatus(user, id, dto.status, dto.response);
  }

  @Delete('applications/:id')
  @ApiOperation({ summary: 'Withdraw a pending application (student); returns the new status counts' })
  @Auth('STUDENT')
  withdraw(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.applications.withdraw(user, id);
  }
}
