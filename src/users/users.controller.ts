import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { AuthGuard } from '../auth/auth.guard.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('verify')
  //@UseGuards(AuthGuard)
  verify(@Query('token') token: string) {
    return this.usersService.verifyUser(token);
  } 
}
