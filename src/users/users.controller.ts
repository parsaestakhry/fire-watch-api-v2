import { Controller, Get, Param, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('verify')
  verify(@Query('token') token: string) {
    return this.usersService.verifyUser(token);
  }
}
