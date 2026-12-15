import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { CITIES, FIELDS, FORMATS } from '../../common/constants.js';

export class CreateInternshipDto {
  @IsString() @MinLength(5) @MaxLength(100)
  title: string;

  @IsString() @MinLength(30) @MaxLength(5000)
  description: string;

  @IsArray() @ArrayMinSize(1) @IsString({ each: true }) @IsNotEmpty({ each: true })
  requirements: string[];

  @IsIn(CITIES)
  city: string;

  @IsIn(FORMATS)
  format: string;

  @IsIn(FIELDS)
  field: string;

  @IsBoolean()
  paid: boolean;

  /** Required (and > 0) only for paid internships */
  @ValidateIf((o: CreateInternshipDto) => o.paid === true)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  salary?: number | null;

  @IsDateString()
  deadline: string;
}
