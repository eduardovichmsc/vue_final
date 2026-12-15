import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateApplicationDto {
  @IsString() @MinLength(10) @MaxLength(1000)
  message: string;
}
