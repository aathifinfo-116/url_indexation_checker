import { Controller, Get, Post, Put, Body, UseGuards, Req } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';

@Controller('user')
export class AdminController {
    constructor(private readonly adminService: AdminService) { }

    // GET /api/v1/user/admins
    @Get('admins')
    // @UseGuards(JwtAuthGuard)
    async getAllAdmins() {
        return this.adminService.findAllAdmins();
    }

    // GET /api/v1/user/admin/me
    @Get('admin/me')
    // @UseGuards(JwtAuthGuard)
    async getMe(@Req() req) {
        return req.user; // Injected by JWT Strategy
    }

    // POST /api/v1/user/admin/addnew
    @Post('admin/addnew')
    // @UseGuards(JwtAuthGuard)
    async createAdmin(@Body() payload: any) {
        return this.adminService.createNewAdmin(payload);
    }

    // PUT /api/v1/user/admin/update
    @Put('admin/update')
    @UseGuards(JwtAuthGuard)
    async updateAdmin(@Req() req, @Body() payload: any) {
        return this.adminService.update(req.user.id, payload);
    }
}