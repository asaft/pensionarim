import {
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  // Optional fields accept null so an edit can clear them.
  @IsOptional()
  @IsString()
  @MaxLength(300)
  subtitle?: string | null;

  @IsInt()
  @IsPositive()
  typeId: number;

  // Full ISO 8601 timestamps with a time zone, e.g. 2026-12-01T18:00:00.000Z.
  @IsISO8601({ strict: true })
  dateStart: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  dateEnd?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  comments?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  location?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  street?: string | null;
}
