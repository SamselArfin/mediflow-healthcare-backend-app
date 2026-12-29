import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import {
  CreateLabOrderDto,
  CreateLabTestDto,
  UpdateLabOrderItemResultDto,
  UpdateLabTestDto,
} from './dto/lab.dto.js';
import { LabService } from './lab.service.js';

@ApiTags('Lab Tests & Orders')
@Controller('lab')
export class LabController {
  constructor(private readonly labService: LabService) {}

  @Post('tests')
  @ApiBearerAuth('access-token')
  @Roles('ADMIN', 'LAB_TECH')
  @ApiOperation({ summary: 'Create a diagnostic lab test' })
  createTest(@Body() dto: CreateLabTestDto) {
    return this.labService.createTest(dto);
  }

  @Public()
  @Get('tests')
  @ApiOperation({ summary: 'List all available diagnostic lab tests' })
  findAllTests() {
    return this.labService.findAllTests();
  }

  @Patch('tests/:id')
  @ApiBearerAuth('access-token')
  @Roles('ADMIN', 'LAB_TECH')
  @ApiOperation({ summary: 'Update a diagnostic lab test' })
  updateTest(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLabTestDto,
  ) {
    return this.labService.updateTest(id, dto);
  }

  @Post('orders')
  @ApiBearerAuth('access-token')
  @Roles('ADMIN', 'DOCTOR', 'RECEPTIONIST')
  @ApiOperation({ summary: 'Create a lab order with one or more tests' })
  createOrder(
    @Body() dto: CreateLabOrderDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.labService.createOrder(dto, user.sub);
  }

  @Get('orders')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'List lab orders with optional filters' })
  @ApiQuery({ name: 'branch_id', required: false, type: Number })
  @ApiQuery({ name: 'patient_id', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  findAllOrders(
    @Query('branch_id') branchId?: string,
    @Query('patient_id') patientId?: string,
    @Query('status') status?: string,
  ) {
    return this.labService.findAllOrders({
      branch_id: branchId ? Number(branchId) : undefined,
      patient_id: patientId ? Number(patientId) : undefined,
      status,
    });
  }

  @Get('orders/:id')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get lab order & report items by ID' })
  findOrderById(@Param('id', ParseIntPipe) id: number) {
    return this.labService.findOrderById(id);
  }

  @Patch('orders/:orderId/items/:itemId/result')
  @ApiBearerAuth('access-token')
  @Roles('ADMIN', 'LAB_TECH', 'DOCTOR')
  @ApiOperation({ summary: 'Update lab test result & auto-complete order when all items finish' })
  updateOrderItemResult(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: UpdateLabOrderItemResultDto,
  ) {
    return this.labService.updateOrderItemResult(orderId, itemId, dto);
  }
}
