import { Injectable, NotFoundException } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CreateLabOrderDto,
  CreateLabTestDto,
  UpdateLabOrderItemResultDto,
  UpdateLabTestDto,
} from './dto/lab.dto.js';

@Injectable()
export class LabService {
  constructor(private readonly prisma: PrismaService) {}

  createTest(dto: CreateLabTestDto) {
    return this.prisma.orm.LabTest.create({
      name: dto.name,
      category: dto.category ?? null,
      description: dto.description ?? null,
      price: new BigNumber(dto.price),
      is_active: dto.is_active ?? true,
    });
  }

  findAllTests() {
    return this.prisma.orm.LabTest.all();
  }

  async updateTest(id: number, dto: UpdateLabTestDto) {
    const existing = await this.prisma.orm.LabTest.where({ id }).first();
    if (!existing) throw new NotFoundException(`LabTest #${id} not found`);

    const data: Record<string, any> = { ...dto };
    if (dto.price !== undefined) {
      data.price = new BigNumber(dto.price);
    }
    await this.prisma.orm.LabTest.where({ id }).updateAll(data);
    return this.prisma.orm.LabTest.where({ id }).first();
  }

  async createOrder(dto: CreateLabOrderDto, orderedByUserId: number) {
    const tests = await this.prisma.orm.LabTest.all();
    const testMap = new Map<number, any>(tests.map((t: any) => [t.id, t]));

    for (const testId of dto.lab_test_ids) {
      if (!testMap.has(testId)) {
        throw new NotFoundException(`LabTest #${testId} not found`);
      }
    }

    const order = await this.prisma.orm.LabOrder.create({
      branch_id: dto.branch_id,
      patient_id: dto.patient_id,
      appointment_id: dto.appointment_id ?? null,
      ordered_by: orderedByUserId,
      order_date: new Date(),
      status: 'PENDING',
    });

    for (const testId of dto.lab_test_ids) {
      const test = testMap.get(testId);
      await this.prisma.orm.LabOrderItem.create({
        lab_order_id: order.id,
        lab_test_id: testId,
        price: test.price as any,
        result_status: 'PENDING',
      });
    }

    return this.findOrderById(order.id);
  }

  findAllOrders(filters?: {
    branch_id?: number;
    patient_id?: number;
    status?: string;
  }) {
    const where: Record<string, any> = {};
    if (filters?.branch_id) where.branch_id = filters.branch_id;
    if (filters?.patient_id) where.patient_id = filters.patient_id;
    if (filters?.status) where.status = filters.status;

    return this.prisma.orm.LabOrder.where(where)
      .include('branch')
      .include('patient')
      .include('items')
      .all();
  }

  async findOrderById(id: number) {
    const order = await this.prisma.orm.LabOrder.where({ id })
      .include('branch')
      .include('patient')
      .include('appointment')
      .include('items')
      .first();
    if (!order) throw new NotFoundException(`LabOrder #${id} not found`);
    return order;
  }

  async updateOrderItemResult(
    orderId: number,
    itemId: number,
    dto: UpdateLabOrderItemResultDto,
  ) {
    const order = await this.findOrderById(orderId);
    const item = order.items?.find((i: any) => i.id === itemId);
    if (!item) {
      throw new NotFoundException(
        `LabOrderItem #${itemId} not found in LabOrder #${orderId}`,
      );
    }

    await this.prisma.orm.LabOrderItem.where({ id: itemId }).updateAll({
      result: dto.result,
      result_status: dto.result_status,
      report_date: dto.result_status === 'COMPLETED' ? new Date() : null,
    });

    const updatedOrder = await this.findOrderById(orderId);
    const allCompleted = updatedOrder.items?.every(
      (i: any) => i.result_status === 'COMPLETED',
    );
    if (allCompleted) {
      await this.prisma.orm.LabOrder.where({ id: orderId }).updateAll({
        status: 'COMPLETED',
      });
    }

    return this.findOrderById(orderId);
  }
}
