import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { CITIES, FIELDS, FORMATS, SORTS } from '../../common/constants.js';
import { ToBoolean } from '../../common/transforms.js';

export class QueryInternshipsDto {
  @IsOptional() @IsString() @MaxLength(100)
  search?: string;

  @IsOptional() @IsIn(CITIES)
  city?: string;

  @IsOptional() @IsIn(FORMATS)
  format?: string;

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
