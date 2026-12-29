import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreatePatientDto {
  @ApiProperty({ example: 'Rahim Uddin', maxLength: 150 })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({ example: 'MALE', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  gender?: string;

  @ApiPropertyOptional({ example: '1992-05-14' })
  @IsOptional()
  @IsDateString()
  date_of_birth?: string;

  @ApiPropertyOptional({ example: 'O+', maxLength: 10 })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  blood_group?: string;

  @ApiPropertyOptional({ example: '+8801711998877', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: 'rahim@example.com', maxLength: 150 })
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @ApiPropertyOptional({ example: 'Mirpur 10, Dhaka' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '+8801911000000', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  emergency_contact?: string;
}

export class UpdatePatientDto extends PartialType(CreatePatientDto) {}
