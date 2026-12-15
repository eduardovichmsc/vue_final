import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { CITIES, FIELDS } from '../../common/constants.js';
import { EmptyToNull } from '../../common/transforms.js';

/** A required column: may be left out, but not sent empty or null */
const sent = (key: string) => ValidateIf((o: Record<string, unknown>) => o[key] !== undefined);

/**
 * PATCH /users/me takes the whole profile form. The server picks the DTO by the user's role:
 * fields of the other role are dropped, empty optional fields become null.
 */
class UpdateCommonDto {
  @sent('fullName') @IsString() @IsNotEmpty() @MaxLength(100)
  fullName?: string;

  /** Link to a picture (http or https). For employers it is also the company logo. Empty or null removes it. */
  @EmptyToNull()
  @IsOptional()
  @MaxLength(500)
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  avatarUrl?: string | null;
}

export class UpdateStudentDto extends UpdateCommonDto {
  @sent('university') @IsString() @IsNotEmpty()
  university?: string;

  @sent('course') @Type(() => Number) @IsInt() @Min(1) @Max(6)
  course?: number;

  @sent('specialty') @IsString() @IsNotEmpty()
  specialty?: string;

  @IsOptional() @IsArray() @IsString({ each: true })
  skills?: string[];

  @IsOptional() @IsString() @MaxLength(1000)
  about?: string;

  @EmptyToNull() @IsOptional() @IsString() @MaxLength(30)
  phone?: string | null;

  @EmptyToNull() @IsOptional() @IsUrl()
  githubUrl?: string | null;
}

export class UpdateEmployerDto extends UpdateCommonDto {
  @sent('companyName') @IsString() @IsNotEmpty()
  companyName?: string;

  @IsOptional() @IsString() @MaxLength(1000)
  description?: string;

  @EmptyToNull() @IsOptional() @IsUrl()
  website?: string | null;

  @sent('city') @IsIn(CITIES)
  city?: string;

  @sent('industry') @IsIn(FIELDS)
  industry?: string;
}

export type UpdateMeDto = UpdateStudentDto | UpdateEmployerDto;
