import { Controller, Post, Get, Body, Res, UnauthorizedException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth/')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // /api/v1/auth/login
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const data = await this.authService.validateUser(loginDto);
    return {
      success: true,
      message: "Login Successful",
      token: data.token,
      user: data.user,
    };
  }


//   /api/v1/auth/logout
  @Get('logout')
  logout() {
    return { message: "Logged out successfully" };
  }
}