import { IsEnum, IsISO8601, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { Gender, Role } from '../user.model.js';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName: string;

  @IsEnum(Gender)
  gender: Gender;

  // Date only, e.g. 1960-04-15.
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'birthDate must be in YYYY-MM-DD format' })
  @IsISO8601({ strict: true })
  birthDate: string;

  // Digits with an optional leading +, dashes and spaces allowed, e.g. 050-1234567 or +972 50 123 4567.
  @Matches(/^\+?[\d\s-]{9,20}$/, { message: 'phoneNumber must be a valid phone number' })
  phoneNumber: string;

  // Defaults to 'user'. Anyone who can reach the API can set this until there's authentication.
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
