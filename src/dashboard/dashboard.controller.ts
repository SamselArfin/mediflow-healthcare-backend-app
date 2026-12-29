import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { DashboardService } from './dashboard.service.js';

@ApiTags('Dashboard & Reports')
@ApiBearerAuth('access-token')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @Roles('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'LAB_TECH')
  @ApiOperation({ summary: 'Get operational & financial summary (optional branch filter)' })
  @ApiQuery({ name: 'branch_id', required: false, type: Number })
  getSummary(@Query('branch_id') branchId?: string) {
    return this.dashboardService.getSummary(
      branchId ? Number(branchId) : undefined,
    );
  }
}
