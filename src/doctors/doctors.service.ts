import { Injectable, NotFoundException } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDoctorDto, UpdateDoctorDto } from './dto/doctors.dto.js';

@Injectable()
export class DoctorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateDoctorDto) {
    return this.prisma.orm.Doctor.create({
      branch_id: dto.branch_id,
      user_id: dto.user_id ?? null,
      name: dto.name,
      specialization: dto.specialization ?? null,
      qualification: dto.qualification ?? null,
      registration_no: dto.registration_no ?? null,
      consultation_fee:
        dto.consultation_fee !== undefined
          ? new BigNumber(dto.consultation_fee)
          : null,
      phone: dto.phone ?? null,
      email: dto.email ?? null,
      is_active: dto.is_active ?? true,
    });
  }

  findAll(filters?: {
    branch_id?: number;
    specialization?: string;
    is_active?: boolean;
  }) {
    const where: Record<string, any> = {};
    if (filters?.branch_id) where.branch_id = filters.branch_id;
    if (filters?.specialization) where.specialization = filters.specialization;
    if (filters?.is_active !== undefined) where.is_active = filters.is_active;

    return this.prisma.orm.Doctor.where(where).include('branch').all();
  }

  async findOne(id: number) {
    const doctor = await this.prisma.orm.Doctor.where({ id })
      .include('branch')
      .first();
    if (!doctor) {
      throw new NotFoundException(`Doctor #${id} not found`);
    }
    return doctor;
  }

  async update(id: number, dto: UpdateDoctorDto) {
    await this.findOne(id);
    const data: Record<string, any> = { ...dto };
    if (dto.consultation_fee !== undefined) {
      data.consultation_fee = new BigNumber(dto.consultation_fee);
    }
    await this.prisma.orm.Doctor.where({ id }).updateAll(data);
    return this.findOne(id);
  }

  async remove(id: number) {
    const doctor = await this.findOne(id);
    await this.prisma.orm.Doctor.where({ id }).deleteAll();
    return doctor;
  }
}
