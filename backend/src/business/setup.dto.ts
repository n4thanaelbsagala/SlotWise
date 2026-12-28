import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsInt, IsNotEmpty, IsString, Max, Min, ValidateNested } from 'class-validator';

export class CreateServiceDto {
  @IsString() @IsNotEmpty() name: string;
  @IsInt() @Min(5) @Max(480) durationMin: number;
  @IsInt() @Min(0) priceCents: number;
}

export class DayDto {
  @IsInt() @Min(0) @Max(6) weekday: number;
  @IsInt() @Min(0) @Max(1439) startMinute: number;
  @IsInt() @Min(1) @Max(1440) endMinute: number;
}

export class HoursDto {
  @IsArray() @ArrayMaxSize(7) @ArrayUnique((d: DayDto) => d.weekday)
  @ValidateNested({ each: true }) @Type(() => DayDto)
  days: DayDto[];
}
