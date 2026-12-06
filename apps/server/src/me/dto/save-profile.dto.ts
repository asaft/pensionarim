import { OmitType } from '@nestjs/mapped-types';
import { IsEmail, IsOptional, MaxLength } from 'class-validator';
import { CreateUserDto } from '../../users/dto/create-user.dto.js';

// What a member can set about themselves. Role is left out: only the admin can promote.
export class SaveProfileDto extends OmitType(CreateUserDto, ['role'] as const) {
  // null clears it.
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string | null;
}
