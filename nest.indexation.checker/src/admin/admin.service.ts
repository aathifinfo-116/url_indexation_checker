// admin/admin.service.ts
import { Injectable, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entity/user.entity';

@Injectable()
export class AdminService {
    // Logger instance for logging
        private readonly logger = new Logger(AdminService.name)

    constructor(
        @InjectRepository(User)
        private adminRepository: Repository<User>,
    ) {}

    async findAllAdmins(): Promise<User[]> {
        this.logger.log('Fetching all admins from the database');
        // Assuming 'role' field distinguishes admins
        return this.adminRepository.find({ where: { role: 'Admin' } });
    }

    async findById(id: number): Promise<User> {
        this.logger.log(`Fetching admin with ID: ${id}`);
        // Find admin by ID
        const admin = await this.adminRepository.findOne({ where: { id } });
        if (!admin) throw new NotFoundException('Admin not found');
        return admin;
    }

    async createNewAdmin(payload: User): Promise<User> {
        this.logger.log(`Creating new admin with email: ${payload.email}`);
        // Check for existing email
        const existing = await this.adminRepository.findOne({ where: { email: payload.email } });
        if (existing) throw new ConflictException('Email already exists');

        // Hash password before saving
        const hashedPassword = await bcrypt.hash(payload.password, 10);
        const newAdmin = this.adminRepository.create({
            ...payload,
            password: hashedPassword,
            role: 'Admin'
        });

        // Save new admin to the database
        return await this.adminRepository.save(newAdmin);
    }

    async update(id: number, payload: any): Promise<User> {
        this.logger.log(`Updating admin with ID: ${id}`);
        // Update admin details
        const admin = await this.findById(id);
        if (payload.password) {
            payload.password = await bcrypt.hash(payload.password, 10);
        }
        Object.assign(admin, payload);

        // Save updated admin to the database
        return this.adminRepository.save(admin);
    }

    // Method created to support AuthService without direct Repository injection
    async findByEmailForAuth(email: string): Promise<User | null> {
        this.logger.log(`Finding admin by email for authentication: ${email}`);
        // Find admin by email for authentication
        return this.adminRepository.findOne({
            where: { email },
            select: ['id', 'email', 'password', 'role'], // Password must be explicitly selected for bcrypt comparison
        });
    }
}