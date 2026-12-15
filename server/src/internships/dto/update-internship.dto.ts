import { OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min, ValidateIf } from 'class-validator';
import { CreateInternshipDto } from './create-internship.dto.js';

export class UpdateInternshipDto extends PartialType(OmitType(CreateInternshipDto, ['salary'] as const)) {
  /** Validated whenever it is sent (null clears it for unpaid internships) */
  @ValidateIf((o: UpdateInternshipDto) => o.salary !== null && o.salary !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  salary?: number | null;
}
