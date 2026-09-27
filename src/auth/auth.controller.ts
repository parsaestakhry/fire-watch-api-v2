import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RefreshTokenDTO } from './dto/refresh-token.dto.js';
import type { SignInDTO } from './dto/sign-in.dto.js';
import { RegisterDTO } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('login')
  signIn(@Body() signInDTO: SignInDTO) {
    return this.authService.signIn(signInDTO.email, signInDTO.password);
  }

  @HttpCode(HttpStatus.OK)
  @Post('register')
  register(@Body() registerDTO: RegisterDTO) {
    return this.authService.register({
      email: registerDTO.email,
      first_name: registerDTO.first_name,
      last_name: registerDTO.last_name,
      password: registerDTO.password,
    });
  }

  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  refresh(@Body() refreshTokenDTO: RefreshTokenDTO) {
    return this.authService.refresh(refreshTokenDTO.refresh_token);
  }
}
