// admin/admin.service.ts
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entity/user.entity';

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(User)
        private adminRepository: Repository<User>,
    ) {}

    async findAllAdmins(): Promise<User[]> {
        return this.adminRepository.find({ where: { role: 'Admin' } });
    }

    async findById(id: number): Promise<User> {
        const admin = await this.adminRepository.findOne({ where: { id } });
        if (!admin) throw new NotFoundException('Admin not found');
        return admin;
    }

    async createNewAdmin(payload: User): Promise<User> {
        const existing = await this.adminRepository.findOne({ where: { email: payload.email } });
        if (existing) throw new ConflictException('Email already exists');

        const hashedPassword = await bcrypt.hash(payload.password, 10);
        const newAdmin = this.adminRepository.create({
            ...payload,
            password: hashedPassword,
            role: 'Admin'
        });

        return await this.adminRepository.save(newAdmin);
    }

    async update(id: number, payload: any): Promise<User> {
        const admin = await this.findById(id);
        if (payload.password) {
            payload.password = await bcrypt.hash(payload.password, 10);
        }
        Object.assign(admin, payload);
        return this.adminRepository.save(admin);
    }

    // Method created to support AuthService without direct Repository injection
    async findByEmailForAuth(email: string): Promise<User | null> {
        return this.adminRepository.findOne({
            where: { email },
            select: ['id', 'email', 'password', 'role'], // Password must be explicitly selected for bcrypt comparison
        });
    }
}