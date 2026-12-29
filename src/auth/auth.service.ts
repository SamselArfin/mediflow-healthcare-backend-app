import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthenticatedUser } from './decorators/current-user.decorator.js';
import { LoginDto, RegisterDto } from './dto/auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.orm.User.where({
      email: dto.email,
    }).first();
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.orm.User.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      phone: dto.phone ?? null,
      branch_id: dto.branch_id ?? null,
      status: 'ACTIVE',
    });

    const roleName = (dto.role ?? 'PATIENT').toUpperCase();
    let role = await this.prisma.orm.Role.where({ name: roleName }).first();
    if (!role) {
      role = await this.prisma.orm.Role.create({
        name: roleName,
        description: `${roleName} role`,
      });
    }

    await this.prisma.orm.UserRole.create({
      user_id: user.id,
      role_id: role.id,
    });

    const roles = [role.name];
    const accessToken = await this.signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      branchId: user.branch_id ?? null,
      roles,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        branch_id: user.branch_id,
        status: user.status,
        roles,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.orm.User.where({
      email: dto.email,
    }).first();
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status && user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Account is inactive or suspended');
    }

    const userRoles = await this.prisma.orm.UserRole.where({
      user_id: user.id,
    })
      .include('role')
      .all();
    const roles = userRoles.map((ur: any) => ur.role?.name).filter(Boolean);

    const accessToken = await this.signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      branchId: user.branch_id ?? null,
      roles,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        branch_id: user.branch_id,
        status: user.status,
        roles,
      },
    };
  }

  async getProfile(userId: number) {
    const user = await this.prisma.orm.User.where({ id: userId }).first();
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const userRoles = await this.prisma.orm.UserRole.where({
      user_id: user.id,
    })
      .include('role')
      .all();
    const roles = userRoles.map((ur: any) => ur.role?.name).filter(Boolean);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      branch_id: user.branch_id,
      status: user.status,
      roles,
      created_at: user.created_at,
    };
  }

  private async signToken(payload: AuthenticatedUser): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET ?? 'mediflow-dev-secret-change-in-prod',
      expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as any,
    });
  }
}
