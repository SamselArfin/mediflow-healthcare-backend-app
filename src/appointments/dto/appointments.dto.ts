import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  branch_id!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  patient_id!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  doctor_id!: number;

  @ApiProperty({ example: '2026-12-30' })
  @IsDateString()
  appointment_date!: string;

  @ApiProperty({ example: '10:30:00', description: 'HH:mm:ss format' })
  @IsString()
  @Matches(/^\d{2}:\d{2}(:\d{2})?$/, {
    message: 'appointment_time must be in HH:mm or HH:mm:ss format',
  })
  appointment_time!: string;

  @ApiPropertyOptional({ example: 'Chest pain and regular checkup' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateAppointmentStatusDto {
  @ApiProperty({
    example: 'CONFIRMED',
    enum: ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  })
  @IsString()
  @IsIn(['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
  status!: string;
}
