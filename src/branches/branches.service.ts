import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto.js';

@Injectable()
export class BranchesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBranchDto) {
    return this.prisma.orm.Branch.create({
      name: dto.name,
      address: dto.address ?? null,
      phone: dto.phone ?? null,
      email: dto.email ?? null,
      is_active: dto.is_active ?? true,
    });
  }

  findAll() {
    return this.prisma.orm.Branch.all();
  }

  async findOne(id: number) {
    const branch = await this.prisma.orm.Branch.where({ id }).first();
    if (!branch) {
      throw new NotFoundException(`Branch #${id} not found`);
    }
    return branch;
  }

  async update(id: number, dto: UpdateBranchDto) {
    await this.findOne(id);
    await this.prisma.orm.Branch.where({ id }).updateAll(dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    const branch = await this.findOne(id);
    await this.prisma.orm.Branch.where({ id }).deleteAll();
    return branch;
  }
}
