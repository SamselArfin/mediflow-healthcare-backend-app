import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateLabTestDto {
  @ApiProperty({ example: 'Complete Blood Count (CBC)', maxLength: 150 })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({ example: 'Hematology', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @ApiPropertyOptional({ example: 'Full blood panel test' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 650 })
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateLabTestDto extends PartialType(CreateLabTestDto) {}

export class CreateLabOrderDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  branch_id!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  patient_id!: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  appointment_id?: number;

  @ApiProperty({ example: [1, 2], type: [Number] })
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  lab_test_ids!: number[];
}

export class UpdateLabOrderItemResultDto {
  @ApiProperty({ example: 'Hemoglobin: 14.2 g/dL (Normal)' })
  @IsString()
  result!: string;

  @ApiProperty({
    example: 'COMPLETED',
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED'],
  })
  @IsString()
  @IsIn(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
  result_status!: string;
}
