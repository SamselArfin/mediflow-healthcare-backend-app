import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateDoctorDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  branch_id!: number;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  user_id?: number;

  @ApiProperty({ example: 'Dr. Mahmudul Hasan', maxLength: 150 })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({ example: 'Cardiology', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  specialization?: string;

  @ApiPropertyOptional({ example: 'MBBS, FCPS (Medicine)', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  qualification?: string;

  @ApiPropertyOptional({ example: 'BMDC-A-45210', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  registration_no?: string;

  @ApiPropertyOptional({ example: 1000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  consultation_fee?: number;

  @ApiPropertyOptional({ example: '+8801811000000', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: 'mahmudul@mediflow.com', maxLength: 150 })
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateDoctorDto extends PartialType(CreateDoctorDto) {}
