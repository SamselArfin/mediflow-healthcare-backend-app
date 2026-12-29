import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CreatePrescriptionDto } from './dto/prescriptions.dto.js';
import { PrescriptionsService } from './prescriptions.service.js';

@ApiTags('Prescriptions')
@ApiBearerAuth('access-token')
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Post()
  @Roles('ADMIN', 'DOCTOR')
  @ApiOperation({ summary: 'Create a prescription with medicine items (Doctor/Admin)' })
  create(@Body() dto: CreatePrescriptionDto) {
    return this.prescriptionsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List prescriptions with optional filters' })
  @ApiQuery({ name: 'patient_id', required: false, type: Number })
  @ApiQuery({ name: 'doctor_id', required: false, type: Number })
  @ApiQuery({ name: 'appointment_id', required: false, type: Number })
  findAll(
    @Query('patient_id') patientId?: string,
    @Query('doctor_id') doctorId?: string,
    @Query('appointment_id') appointmentId?: string,
  ) {
    return this.prescriptionsService.findAll({
      patient_id: patientId ? Number(patientId) : undefined,
      doctor_id: doctorId ? Number(doctorId) : undefined,
      appointment_id: appointmentId ? Number(appointmentId) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get prescription by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.prescriptionsService.findOne(id);
  }
}
