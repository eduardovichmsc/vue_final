import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { isUniqueViolation, joinList } from '../common/list.js';
import { toUserDto, USER_INCLUDE } from '../users/user.serializer.js';
import type { Role } from '../common/constants.js';
import type { AuthUser } from './auth-user.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, 10);
    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash,
          role: dto.role,
          fullName: dto.fullName,
          avatarUrl: dto.avatarUrl ?? null,
          ...(dto.role === 'STUDENT'
            ? {
                studentProfile: {
                  create: {
                    university: dto.university!,
                    course: dto.course!,
                    specialty: dto.specialty!,
                    skills: joinList(dto.skills),
                    about: dto.about ?? '',
                    phone: dto.phone ?? null,
                    githubUrl: dto.githubUrl ?? null,
                  },
                },
              }
            : {
                company: {
                  create: {
                    name: dto.companyName!,
                    city: dto.city!,
                    industry: dto.industry!,
                    description: dto.description ?? '',
                    website: dto.website,
                  },
                },
              }),
        },
        include: USER_INCLUDE,
      });
      return this.issue(user);
    } catch (e) {
      if (isUniqueViolation(e)) throw new ConflictException('Email is already registered');
      throw e;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: USER_INCLUDE,
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issue(user);
  }

  async me(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: USER_INCLUDE });
    if (!user) throw new UnauthorizedException();
    return toUserDto(user);
  }

  /** Verifies a bearer token and checks that the user still exists. Returns null when invalid. */
  async resolveToken(token: string): Promise<AuthUser | null> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: number; role: Role }>(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, role: true },
      });
      return user ? { id: user.id, role: user.role as Role } : null;
    } catch {
      return null;
    }
  }

  private async issue(user: Parameters<typeof toUserDto>[0]) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { accessToken, user: toUserDto(user) };
  }
}
