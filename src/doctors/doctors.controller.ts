import {
  Body,
  Controller,
  Delete,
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
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { DoctorsService } from './doctors.service.js';
import { CreateDoctorDto, UpdateDoctorDto } from './dto/doctors.dto.js';

@ApiTags('Doctors')
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create a doctor profile (Admin only)' })
  create(@Body() dto: CreateDoctorDto) {
    return this.doctorsService.create(dto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'List doctors with optional branch/specialization filters' })
  @ApiQuery({ name: 'branch_id', required: false, type: Number })
  @ApiQuery({ name: 'specialization', required: false, type: String })
  @ApiQuery({ name: 'is_active', required: false, type: Boolean })
  findAll(
    @Query('branch_id') branchId?: string,
    @Query('specialization') specialization?: string,
    @Query('is_active') isActive?: string,
  ) {
    return this.doctorsService.findAll({
      branch_id: branchId ? Number(branchId) : undefined,
      specialization,
      is_active: isActive !== undefined ? isActive === 'true' : undefined,
    });
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get doctor by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.doctorsService.findOne(id);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @Roles('ADMIN', 'DOCTOR')
  @ApiOperation({ summary: 'Update doctor profile' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDoctorDto,
  ) {
    return this.doctorsService.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete doctor profile (Admin only)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.doctorsService.remove(id);
  }
}
