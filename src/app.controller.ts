import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './auth/decorators/public.decorator.js';

@ApiTags('Health')
@Controller()
export class AppController {
  @Public()
  @Get()
  @ApiOperation({ summary: 'API health & welcome message' })
  getHello() {
    return {
      success: true,
      message: 'MediFlow Healthcare & Diagnostic Center API is running',
      docs: '/api/docs',
    };
  }

  @Public()
  @Get('api')
  @ApiOperation({ summary: 'API base welcome message' })
  getApiHello() {
    return this.getHello();
  }
}
