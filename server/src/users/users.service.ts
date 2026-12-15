import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { joinList } from '../common/list.js';
import type { AuthUser } from '../auth/auth-user.js';
import type { UpdateEmployerDto, UpdateMeDto, UpdateStudentDto } from './dto/update-me.dto.js';
import { toUserDto, USER_INCLUDE } from './user.serializer.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async updateMe(auth: AuthUser, dto: UpdateMeDto) {
    const { fullName, avatarUrl } = dto;
    const user = await this.prisma.user.update({
      where: { id: auth.id },
      data: {
        fullName,
        avatarUrl,
        ...(auth.role === 'STUDENT' ? { studentProfile: { update: this.studentData(dto as UpdateStudentDto) } } : {}),
        ...(auth.role === 'EMPLOYER' ? { company: { update: this.companyData(dto as UpdateEmployerDto) } } : {}),
      },
      include: USER_INCLUDE,
    });
    return toUserDto(user);
  }

  private studentData({ university, course, specialty, skills, about, phone, githubUrl }: UpdateStudentDto) {
    return { university, course, specialty, about, phone, githubUrl, ...(skills ? { skills: joinList(skills) } : {}) };
  }

  private companyData({ companyName, description, website, city, industry }: UpdateEmployerDto) {
    return { name: companyName, description, website, city, industry };
  }
}
