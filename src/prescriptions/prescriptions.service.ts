import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePrescriptionDto } from './dto/prescriptions.dto.js';

@Injectable()
export class PrescriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePrescriptionDto) {
    const prescription = await this.prisma.orm.Prescription.create({
      appointment_id: dto.appointment_id,
      doctor_id: dto.doctor_id,
      patient_id: dto.patient_id,
      diagnosis: dto.diagnosis ?? null,
      advice: dto.advice ?? null,
      notes: dto.notes ?? null,
    });

    for (const item of dto.items) {
      await this.prisma.orm.PrescriptionItem.create({
        prescription_id: prescription.id,
        medicine_name: item.medicine_name,
        dosage: item.dosage ?? null,
        frequency: item.frequency ?? null,
        duration: item.duration ?? null,
        instructions: item.instructions ?? null,
      });
    }

    return this.findOne(prescription.id);
  }

  findAll(filters?: {
    patient_id?: number;
    doctor_id?: number;
    appointment_id?: number;
  }) {
    const where: Record<string, any> = {};
    if (filters?.patient_id) where.patient_id = filters.patient_id;
    if (filters?.doctor_id) where.doctor_id = filters.doctor_id;
    if (filters?.appointment_id) where.appointment_id = filters.appointment_id;

    return this.prisma.orm.Prescription.where(where)
      .include('items')
      .include('doctor')
      .include('patient')
      .all();
  }

  async findOne(id: number) {
    const prescription = await this.prisma.orm.Prescription.where({ id })
      .include('items')
      .include('doctor')
      .include('patient')
      .include('appointment')
      .first();
    if (!prescription) {
      throw new NotFoundException(`Prescription #${id} not found`);
    }
    return prescription;
  }
}
