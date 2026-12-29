import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { db } from './db.js';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client = db;

  get orm() {
    return db.orm.public;
  }

  async onModuleDestroy() {
    // Prisma 8 postgres driver manages pool lifecycle; kept for NestJS lifecycle compatibility
  }
}
