// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AdminService } from '../admin/admin.service'; // Path to AdminService
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
    constructor(
        // Injecting the service instead of the repository
        private readonly adminService: AdminService, 
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
    ) {}

    async validateUser(loginDto: LoginDto) {
        // Check environement mode 
        console.log("Environment Mode:", this.configService.get<string>('environment'));
        const { email, password } = loginDto;
        
        // Use the new method from AdminService
        const user = await this.adminService.findByEmailForAuth(email);

        // Handle errors gracefully without crashing the system [cite: 47, 50]
        if (!user || !(await bcrypt.compare(password, user.password))) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const payload = { sub: user.id, email: user.email, role: user.role };
        
        // Return token and user details
        return {
            token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                role: user.role
            }
        };
    }
}