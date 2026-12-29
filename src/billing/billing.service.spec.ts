import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { BillingService } from './billing.service.js';

describe('BillingService', () => {
  it('should throw BadRequestException if discount exceeds total_amount', async () => {
    const mockPrisma = { orm: {} } as any;
    const service = new BillingService(mockPrisma);

    await expect(
      service.createInvoice({
        branch_id: 1,
        patient_id: 1,
        total_amount: 500,
        discount: 600,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if payment exceeds remaining balance', async () => {
    const mockPrisma = {
      orm: {
        Invoice: {
          where: vi.fn().mockReturnValue({
            include: vi.fn().mockReturnValue({
              include: vi.fn().mockReturnValue({
                include: vi.fn().mockReturnValue({
                  include: vi.fn().mockReturnValue({
                    include: vi.fn().mockReturnValue({
                      first: vi.fn().mockResolvedValue({
                        id: 1,
                        payable_amount: '1000',
                        payments: [{ amount: '400', status: 'COMPLETED' }],
                      }),
                    }),
                  }),
                }),
              }),
            }),
          }),
        },
      },
    } as any;

    const service = new BillingService(mockPrisma);

    await expect(
      service.recordPayment({
        invoice_id: 1,
        amount: 700,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
