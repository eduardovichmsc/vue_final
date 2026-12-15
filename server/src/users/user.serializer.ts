import type { Company, StudentProfile, User } from '../generated/prisma/client.js';
import { splitList } from '../common/list.js';

export const USER_INCLUDE = { studentProfile: true, company: true } as const;

export type UserWithRelations = User & {
  studentProfile?: StudentProfile | null;
  company?: Company | null;
};

export function toUserDto(user: UserWithRelations) {
  const { passwordHash: _hash, studentProfile, company, ...rest } = user;
  return {
    ...rest,
    studentProfile: studentProfile
      ? {
          university: studentProfile.university,
          course: studentProfile.course,
          specialty: studentProfile.specialty,
          skills: splitList(studentProfile.skills),
          about: studentProfile.about,
          phone: studentProfile.phone,
          githubUrl: studentProfile.githubUrl,
        }
      : null,
    company: company
      ? {
          id: company.id,
          name: company.name,
          description: company.description,
          website: company.website,
          city: company.city,
          industry: company.industry,
        }
      : null,
  };
}
