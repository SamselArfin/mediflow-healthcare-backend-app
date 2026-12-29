import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class PrescriptionItemDto {
  @ApiProperty({ example: 'Napa Extra 500mg', maxLength: 150 })
  @IsString()
  @MaxLength(150)
  medicine_name!: string;

  @ApiPropertyOptional({ example: '1 tablet', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  dosage?: string;

  @ApiPropertyOptional({ example: '1+0+1', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  frequency?: string;

  @ApiPropertyOptional({ example: '7 days', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  duration?: string;

  @ApiPropertyOptional({ example: 'After meal' })
  @IsOptional()
  @IsString()
  instructions?: string;
}

export class CreatePrescriptionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  appointment_id!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  doctor_id!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  patient_id!: number;

  @ApiPropertyOptional({ example: 'Acute viral fever' })
  @IsOptional()
  @IsString()
  diagnosis?: string;

  @ApiPropertyOptional({ example: 'Drink plenty of water and take rest' })
  @IsOptional()
  @IsString()
  advice?: string;

  @ApiPropertyOptional({ example: 'Follow-up after 5 days' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [PrescriptionItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items!: PrescriptionItemDto[];
}
