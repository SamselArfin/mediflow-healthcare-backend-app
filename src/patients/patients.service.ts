import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePatientDto, UpdatePatientDto } from './dto/patients.dto.js';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreatePatientDto) {
    return this.prisma.orm.Patient.create({
      name: dto.name,
      gender: dto.gender ?? null,
      date_of_birth: dto.date_of_birth ? dto.date_of_birth.slice(0, 10) : null,
      blood_group: dto.blood_group ?? null,
      phone: dto.phone ?? null,
      email: dto.email ?? null,
      address: dto.address ?? null,
      emergency_contact: dto.emergency_contact ?? null,
    });
  }

  async findAll(search?: string) {
    const patients = await this.prisma.orm.Patient.all();
    if (!search) {
      return patients;
    }
    const q = search.toLowerCase();
    return patients.filter(
      (p: any) =>
        p.name?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q),
    );
  }

  async findOne(id: number) {
    const patient = await this.prisma.orm.Patient.where({ id })
      .include('appointments')
      .include('prescriptions')
      .include('lab_orders')
      .include('invoices')
      .first();
    if (!patient) {
      throw new NotFoundException(`Patient #${id} not found`);
    }
    return patient;
  }

  async update(id: number, dto: UpdatePatientDto) {
    await this.findOne(id);
    const data: Record<string, any> = { ...dto };
    if (dto.date_of_birth) {
      data.date_of_birth = dto.date_of_birth.slice(0, 10);
    }
    await this.prisma.orm.Patient.where({ id }).updateAll(data);
    return this.findOne(id);
  }

  async remove(id: number) {
    const patient = await this.findOne(id);
    await this.prisma.orm.Patient.where({ id }).deleteAll();
    return patient;
  }
}
