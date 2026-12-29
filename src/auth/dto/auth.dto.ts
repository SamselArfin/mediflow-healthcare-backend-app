import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Dr. Ayesha Rahman', maxLength: 150 })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiProperty({ example: 'ayesha@mediflow.com', maxLength: 150 })
  @IsEmail()
  @MaxLength(150)
  email!: string;

  @ApiProperty({ example: 'StrongPass123!', minLength: 6, maxLength: 100 })
  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password!: string;

  @ApiPropertyOptional({ example: '+8801711000000', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ description: 'Optional branch ID (omit if no branch exists yet)' })
  @IsOptional()
  @IsInt()
  branch_id?: number;

  @ApiPropertyOptional({
    example: 'PATIENT',
    description: 'Role name (defaults to PATIENT)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  role?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'ayesha@mediflow.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongPass123!' })
  @IsString()
  @MinLength(6)
  password!: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'ayesha@mediflow.com' })
  @IsEmail()
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'ayesha@mediflow.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'NewStrongPass123!', minLength: 6, maxLength: 100 })
  @IsString()
  @MinLength(6)
  @MaxLength(100)
  new_password!: string;
}
