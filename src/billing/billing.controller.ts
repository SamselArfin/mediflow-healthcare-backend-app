import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { BillingService } from './billing.service.js';
import { CreateInvoiceDto, CreatePaymentDto } from './dto/billing.dto.js';

@ApiTags('Billing (Invoices & Payments)')
@ApiBearerAuth('access-token')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('invoices')
  @Roles('ADMIN', 'RECEPTIONIST')
  @ApiOperation({ summary: 'Generate an invoice with discount & payable calculation' })
  createInvoice(@Body() dto: CreateInvoiceDto) {
    return this.billingService.createInvoice(dto);
  }

  @Get('invoices')
  @ApiOperation({ summary: 'List invoices with optional filters' })
  @ApiQuery({ name: 'branch_id', required: false, type: Number })
  @ApiQuery({ name: 'patient_id', required: false, type: Number })
  @ApiQuery({ name: 'payment_status', required: false, type: String })
  findAllInvoices(
    @Query('branch_id') branchId?: string,
    @Query('patient_id') patientId?: string,
    @Query('payment_status') paymentStatus?: string,
  ) {
    return this.billingService.findAllInvoices({
      branch_id: branchId ? Number(branchId) : undefined,
      patient_id: patientId ? Number(patientId) : undefined,
      payment_status: paymentStatus,
    });
  }

  @Get('invoices/:id')
  @ApiOperation({ summary: 'Get invoice details with paid amount & remaining balance' })
  findInvoiceById(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.findInvoiceById(id);
  }

  @Post('payments')
  @Roles('ADMIN', 'RECEPTIONIST', 'PATIENT')
  @ApiOperation({ summary: 'Record full or partial payment for an invoice' })
  recordPayment(@Body() dto: CreatePaymentDto) {
    return this.billingService.recordPayment(dto);
  }
}
