import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateInvoiceDto {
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

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  lab_order_id?: number;

  @ApiProperty({ example: 1650 })
  @IsNumber()
  @Min(0)
  total_amount!: number;

  @ApiPropertyOptional({ example: 150, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;
}

export class CreatePaymentDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  invoice_id!: number;

  @ApiProperty({ example: 1000 })
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiPropertyOptional({ example: 'BKASH', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  payment_method?: string;

  @ApiPropertyOptional({ example: 'TXN-987654321', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  transaction_id?: string;
}
