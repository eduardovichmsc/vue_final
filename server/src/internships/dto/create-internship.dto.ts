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
import { Trim } from '../../common/transforms.js';

export class CreateInternshipDto {
  @Trim() @IsString() @MinLength(5) @MaxLength(100)
  title: string;

  @Trim() @IsString() @MinLength(30) @MaxLength(5000)
  description: string;

  @Trim() @IsArray() @ArrayMinSize(1) @IsString({ each: true }) @IsNotEmpty({ each: true })
  requirements: string[];

  @IsIn(CITIES)
  city: string;

  @IsIn(FORMATS)
  format: string;

  @IsIn(FIELDS)
  field: string;

  @IsBoolean()
  paid: boolean;

  /** Required (and > 0) only for paid internships; ignored for unpaid ones */
  @ValidateIf((o: CreateInternshipDto) => o.paid === true)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  salary?: number | null;

  /** Any time of the chosen day: the internship closes at the end of that day */
  @IsDateString()
  deadline: string;
}
