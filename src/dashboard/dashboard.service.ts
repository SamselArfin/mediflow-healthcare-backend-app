import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(branchId?: number) {
    const branchWhere = branchId ? { branch_id: branchId } : {};

    const [branches, doctors, patients, appointments, labOrders, invoices, payments] =
      await Promise.all([
        this.prisma.orm.Branch.all(),
        this.prisma.orm.Doctor.where(branchWhere).all(),
        this.prisma.orm.Patient.all(),
        this.prisma.orm.Appointment.where(branchWhere).all(),
        this.prisma.orm.LabOrder.where(branchWhere).all(),
        this.prisma.orm.Invoice.where(branchWhere).all(),
        this.prisma.orm.Payment.all(),
      ]);

    const totalRevenue = invoices.reduce(
      (sum: number, inv: any) => sum + Number(inv.payable_amount ?? 0),
      0,
    );

    const invoiceIds = new Set(invoices.map((inv: any) => inv.id));
    const totalPaid = payments
      .filter((p: any) => p.status === 'COMPLETED' && invoiceIds.has(p.invoice_id))
      .reduce((sum: number, p: any) => sum + Number(p.amount ?? 0), 0);

    return {
      branch_id: branchId ?? null,
      totals: {
        branches: branches.length,
        doctors: doctors.length,
        patients: patients.length,
        appointments: appointments.length,
        lab_orders: labOrders.length,
        invoices: invoices.length,
      },
      appointments_by_status: {
        PENDING: appointments.filter((a: any) => a.status === 'PENDING').length,
        CONFIRMED: appointments.filter((a: any) => a.status === 'CONFIRMED').length,
        IN_PROGRESS: appointments.filter((a: any) => a.status === 'IN_PROGRESS').length,
        COMPLETED: appointments.filter((a: any) => a.status === 'COMPLETED').length,
        CANCELLED: appointments.filter((a: any) => a.status === 'CANCELLED').length,
      },
      lab_orders_by_status: {
        PENDING: labOrders.filter((l: any) => l.status === 'PENDING').length,
        COMPLETED: labOrders.filter((l: any) => l.status === 'COMPLETED').length,
      },
      finance: {
        total_revenue: totalRevenue,
        total_paid: totalPaid,
        outstanding_balance: Math.max(0, totalRevenue - totalPaid),
      },
    };
  }
}
