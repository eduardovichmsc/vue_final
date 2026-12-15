import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateStatusDto {
  @IsIn(['ACCEPTED', 'REJECTED'])
  status: 'ACCEPTED' | 'REJECTED';

  /** Message to the student: next steps, interview time, or the reason for rejection */
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  response?: string;
}
