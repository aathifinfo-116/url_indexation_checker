import { Controller, Get, Post, Put, Body, UseGuards, Req } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';

@Controller('user')
export class AdminController {
    constructor(private readonly adminService: AdminService) { }

    @Get('admins')
    // @UseGuards(JwtAuthGuard)
    async getAllAdmins() {
        return this.adminService.findAllAdmins();
    }

    @Get('admin/me')
    // @UseGuards(JwtAuthGuard)
    async getMe(@Req() req) {
        return req.user; // Injected by JWT Strategy
    }

    @Post('admin/addnew')
    // @UseGuards(JwtAuthGuard)
    async createAdmin(@Body() payload: any) {
        return this.adminService.createNewAdmin(payload);
    }

    @Put('admin/update')
    // @UseGuards(JwtAuthGuard)
    async updateAdmin(@Req() req, @Body() payload: any) {
        return this.adminService.update(req.user.id, payload);
    }
}