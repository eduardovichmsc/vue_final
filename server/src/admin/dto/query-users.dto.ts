import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { ROLES, type Role } from '../../common/constants.js';

export class QueryUsersDto {
  /** "ALL" or "" means every role, so the client can send its filter as is */
  @Transform(({ value }) => (value === 'ALL' || value === '' ? undefined : value))
  @IsOptional() @IsIn(ROLES)
  role?: Role;

  /** Part of the name or email; spaces around it are ignored, "" means no search */
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsOptional() @IsString() @MaxLength(100)
  search?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50)
  limit: number = 10;
}
