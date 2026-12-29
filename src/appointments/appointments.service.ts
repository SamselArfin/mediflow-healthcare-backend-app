import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CreateAppointmentDto,
  UpdateAppointmentStatusDto,
} from './dto/appointments.dto.js';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto) {
    const normalizedTime =
      dto.appointment_time.length === 5
        ? `${dto.appointment_time}:00`
        : dto.appointment_time;

    const existing = await this.prisma.orm.Appointment.where({
      doctor_id: dto.doctor_id,
    }).all();

    const targetDate = dto.appointment_date.slice(0, 10);
    const conflict = existing.find((appt: any) => {
      if (appt.status === 'CANCELLED') return false;
      const apptDate = String(appt.appointment_date).slice(0, 10);
      const apptTime = String(appt.appointment_time).slice(0, 8);
      return apptDate === targetDate && apptTime === normalizedTime;
    });

    if (conflict) {
      throw new ConflictException(
        'This time slot is already booked for the selected doctor',
      );
    }

    const created = await this.prisma.orm.Appointment.create({
      branch_id: dto.branch_id,
      patient_id: dto.patient_id,
      doctor_id: dto.doctor_id,
      appointment_date: targetDate,
      appointment_time: normalizedTime,
      status: 'PENDING',
      reason: dto.reason ?? null,
    });

    return this.findOne(created.id);
  }

  findAll(filters?: {
    branch_id?: number;
    doctor_id?: number;
    patient_id?: number;
    status?: string;
  }) {
    const where: Record<string, any> = {};
    if (filters?.branch_id) where.branch_id = filters.branch_id;
    if (filters?.doctor_id) where.doctor_id = filters.doctor_id;
    if (filters?.patient_id) where.patient_id = filters.patient_id;
    if (filters?.status) where.status = filters.status;

    return this.prisma.orm.Appointment.where(where)
      .include('branch')
      .include('patient')
      .include('doctor')
      .all();
  }

  async getQueue(doctorId: number, date: string, branchId?: number) {
    const where: Record<string, any> = { doctor_id: doctorId };
    if (branchId) where.branch_id = branchId;

    const appointments = await this.prisma.orm.Appointment.where(where)
      .include('patient')
      .include('doctor')
      .all();

    const targetDate = date.slice(0, 10);
    const dayQueue = appointments
      .filter((appt: any) => {
        if (appt.status === 'CANCELLED') return false;
        const apptDate = String(appt.appointment_date).slice(0, 10);
        return apptDate === targetDate;
      })
      .sort((a: any, b: any) =>
        String(a.appointment_time).localeCompare(String(b.appointment_time)),
      );

    const currentServingIndex = dayQueue.findIndex(
      (a: any) => a.status === 'IN_PROGRESS',
    );
    const waitingCount = dayQueue.filter(
      (a: any) => a.status === 'PENDING' || a.status === 'CONFIRMED',
    ).length;

    return {
      doctor_id: doctorId,
      date: targetDate,
      total_appointments: dayQueue.length,
      current_serial: currentServingIndex >= 0 ? currentServingIndex + 1 : null,
      waiting_count: waitingCount,
      queue: dayQueue.map((item: any, idx: number) => ({
        serial_number: idx + 1,
        appointment_id: item.id,
        patient_id: item.patient_id,
        patient_name: item.patient?.name ?? null,
        appointment_time: item.appointment_time,
        status: item.status,
      })),
    };
  }

  async findOne(id: number) {
    const appt = await this.prisma.orm.Appointment.where({ id })
      .include('branch')
      .include('patient')
      .include('doctor')
      .include('prescriptions')
      .include('lab_orders')
      .include('invoices')
      .first();
    if (!appt) {
      throw new NotFoundException(`Appointment #${id} not found`);
    }
    return appt;
  }

  async updateStatus(id: number, dto: UpdateAppointmentStatusDto) {
    await this.findOne(id);
    await this.prisma.orm.Appointment.where({ id }).updateAll({
      status: dto.status,
    });
    return this.findOne(id);
  }
}
