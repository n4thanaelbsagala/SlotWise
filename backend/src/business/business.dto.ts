import { IsNotEmpty, IsString, IsTimeZone } from 'class-validator';

export class CreateBusinessDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsNotEmpty() category: string;
  @IsString() @IsNotEmpty() address: string;
  @IsTimeZone() timeZone: string;
}
