import { IsDateString, IsOptional } from "class-validator";

export class ReportRangeDto {
  @IsDateString()
  @IsOptional()
  from?: string;

  @IsDateString()
  @IsOptional()
  to?: string;
}