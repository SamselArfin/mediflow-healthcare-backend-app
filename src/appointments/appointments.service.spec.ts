import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AppointmentsService } from './appointments.service.js';

describe('AppointmentsService', () => {
  it('should throw ConflictException when booking an already occupied slot', async () => {
    const mockPrisma = {
      orm: {
        Appointment: {
          where: vi.fn().mockReturnValue({
            all: vi.fn().mockResolvedValue([
              {
                id: 1,
                doctor_id: 1,
                appointment_date: '2026-12-30',
                appointment_time: '10:30:00',
                status: 'CONFIRMED',
              },
            ]),
          }),
        },
      },
    } as any;

    const service = new AppointmentsService(mockPrisma);

    await expect(
      service.create({
        branch_id: 1,
        patient_id: 2,
        doctor_id: 1,
        appointment_date: '2026-12-30',
        appointment_time: '10:30:00',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
