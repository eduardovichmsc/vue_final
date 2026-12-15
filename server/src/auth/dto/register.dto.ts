import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { CITIES, FIELDS, REGISTER_ROLES } from '../../common/constants.js';
import { EmptyToNull } from '../../common/transforms.js';

const isStudent = (o: RegisterDto) => o.role === 'STUDENT';
const isEmployer = (o: RegisterDto) => o.role === 'EMPLOYER';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @IsIn(REGISTER_ROLES)
  role: 'STUDENT' | 'EMPLOYER';

  // --- student ---
  @ValidateIf(isStudent)
  @IsString()
  @IsNotEmpty()
  university?: string;

  @ValidateIf(isStudent)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(6)
  course?: number;

  @ValidateIf(isStudent)
  @IsString()
  @IsNotEmpty()
  specialty?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  about?: string;

  // --- employer ---
  @ValidateIf(isEmployer)
  @IsString()
  @IsNotEmpty()
  companyName?: string;

  @ValidateIf(isEmployer)
  @IsIn(CITIES)
  city?: string;

  @ValidateIf(isEmployer)
  @IsIn(FIELDS)
  industry?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @EmptyToNull()
  @IsOptional()
  @IsUrl()
  website?: string | null;

  // --- optional extras of the profile form (the client may send the whole form) ---
  @EmptyToNull()
  @IsOptional()
  @MaxLength(500)
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  avatarUrl?: string | null;

  @EmptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @EmptyToNull()
  @IsOptional()
  @IsUrl()
  githubUrl?: string | null;
}
