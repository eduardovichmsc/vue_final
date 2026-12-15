import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { CITIES, FIELDS, FORMATS, SORTS } from '../../common/constants.js';
import { EmptyToUndefined, ToBoolean } from '../../common/transforms.js';

/** Empty values (the client sends its whole filter form) mean "no filter" */

export class QueryInternshipsDto {
  @EmptyToUndefined()
  @IsOptional() @IsString() @MaxLength(100)
  search?: string;

  @EmptyToUndefined()
  @IsOptional() @IsIn(CITIES)
  city?: string;

  @EmptyToUndefined()
  @IsOptional() @IsIn(FORMATS)
  format?: string;

  @EmptyToUndefined()
  @IsOptional() @IsIn(FIELDS)
  field?: string;

  @IsOptional() @ToBoolean() @IsBoolean()
  paid?: boolean;

  @IsOptional() @ToBoolean() @IsBoolean()
  onlyOpen?: boolean;

  @IsOptional() @IsIn(SORTS)
  sort?: (typeof SORTS)[number] = 'newest';

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50)
  limit: number = 9;
}
