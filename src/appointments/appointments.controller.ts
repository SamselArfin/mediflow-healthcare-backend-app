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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { AppointmentsService } from './appointments.service.js';
import {
  CreateAppointmentDto,
  UpdateAppointmentStatusDto,
} from './dto/appointments.dto.js';

@ApiTags('Appointments & Queue')
@ApiBearerAuth('access-token')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles('ADMIN', 'RECEPTIONIST', 'PATIENT')
  @ApiOperation({ summary: 'Book an appointment (prevents double-booking)' })
  @ApiResponse({ status: 201, description: 'Appointment booked' })
  @ApiResponse({ status: 409, description: 'Slot already booked' })
  create(@Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List appointments with optional filters' })
  @ApiQuery({ name: 'branch_id', required: false, type: Number })
  @ApiQuery({ name: 'doctor_id', required: false, type: Number })
  @ApiQuery({ name: 'patient_id', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  findAll(
    @Query('branch_id') branchId?: string,
    @Query('doctor_id') doctorId?: string,
    @Query('patient_id') patientId?: string,
    @Query('status') status?: string,
  ) {
    return this.appointmentsService.findAll({
      branch_id: branchId ? Number(branchId) : undefined,
      doctor_id: doctorId ? Number(doctorId) : undefined,
      patient_id: patientId ? Number(patientId) : undefined,
      status,
    });
  }

  @Get('queue')
  @ApiOperation({ summary: 'Get live doctor queue & serial numbers for a date' })
  @ApiQuery({ name: 'doctor_id', required: true, type: Number })
  @ApiQuery({ name: 'date', required: true, type: String, example: '2026-12-30' })
  @ApiQuery({ name: 'branch_id', required: false, type: Number })
  getQueue(
    @Query('doctor_id', ParseIntPipe) doctorId: number,
    @Query('date') date: string,
    @Query('branch_id') branchId?: string,
  ) {
    return this.appointmentsService.getQueue(
      doctorId,
      date,
      branchId ? Number(branchId) : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get appointment details by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.appointmentsService.findOne(id);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'RECEPTIONIST', 'DOCTOR')
  @ApiOperation({ summary: 'Update appointment status' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.appointmentsService.updateStatus(id, dto);
  }
}
