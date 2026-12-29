import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateInvoiceDto, CreatePaymentDto } from './dto/billing.dto.js';

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  async createInvoice(dto: CreateInvoiceDto) {
    const discount = dto.discount ?? 0;
    if (discount > dto.total_amount) {
      throw new BadRequestException('Discount cannot exceed total_amount');
    }

    const payableAmount = dto.total_amount - discount;
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const created = await this.prisma.orm.Invoice.create({
      branch_id: dto.branch_id,
      patient_id: dto.patient_id,
      appointment_id: dto.appointment_id ?? null,
      lab_order_id: dto.lab_order_id ?? null,
      invoice_number: invoiceNumber,
      total_amount: new BigNumber(dto.total_amount),
      discount: new BigNumber(discount),
      payable_amount: new BigNumber(payableAmount),
      payment_status: payableAmount === 0 ? 'PAID' : 'UNPAID',
    });

    return this.findInvoiceById(created.id);
  }

  findAllInvoices(filters?: {
    branch_id?: number;
    patient_id?: number;
    payment_status?: string;
  }) {
    const where: Record<string, any> = {};
    if (filters?.branch_id) where.branch_id = filters.branch_id;
    if (filters?.patient_id) where.patient_id = filters.patient_id;
    if (filters?.payment_status) where.payment_status = filters.payment_status;

    return this.prisma.orm.Invoice.where(where)
      .include('branch')
      .include('patient')
      .include('payments')
      .all();
  }

  async findInvoiceById(id: number) {
    const invoice = await this.prisma.orm.Invoice.where({ id })
      .include('branch')
      .include('patient')
      .include('appointment')
      .include('lab_order')
      .include('payments')
      .first();
    if (!invoice) {
      throw new NotFoundException(`Invoice #${id} not found`);
    }

    const paidAmount = (invoice.payments ?? [])
      .filter((p: any) => p.status === 'COMPLETED')
      .reduce((sum: number, p: any) => sum + Number(p.amount), 0);

    const payable = Number(invoice.payable_amount);
    const remainingBalance = Math.max(0, payable - paidAmount);

    return {
      ...invoice,
      paid_amount: paidAmount,
      remaining_balance: remainingBalance,
    };
  }

  async recordPayment(dto: CreatePaymentDto) {
    const invoice = await this.findInvoiceById(dto.invoice_id);
    if (invoice.remaining_balance <= 0) {
      throw new BadRequestException('Invoice is already fully paid');
    }
    if (dto.amount > invoice.remaining_balance) {
      throw new BadRequestException(
        `Payment amount (${dto.amount}) exceeds remaining balance (${invoice.remaining_balance})`,
      );
    }

    const payment = await this.prisma.orm.Payment.create({
      invoice_id: dto.invoice_id,
      amount: new BigNumber(dto.amount),
      payment_method: dto.payment_method ?? 'CASH',
      transaction_id: dto.transaction_id ?? null,
      payment_date: new Date(),
      status: 'COMPLETED',
    });

    const newPaid = invoice.paid_amount + dto.amount;
    const payable = Number(invoice.payable_amount);
    const newStatus = newPaid >= payable ? 'PAID' : 'PARTIAL';

    await this.prisma.orm.Invoice.where({ id: dto.invoice_id }).updateAll({
      payment_status: newStatus,
    });

    return {
      payment,
      invoice_status: newStatus,
      remaining_balance: Math.max(0, payable - newPaid),
    };
  }
}
