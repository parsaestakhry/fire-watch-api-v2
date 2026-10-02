import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  Headers,
  MaxFileSizeValidator,
  Param,
  ParseIntPipe,
  ParseFilePipe,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { CreateUploadDTO } from './dto/create-upload.dto.js';
import { UploadsService } from './uploads.service.js';
import type { Multer } from 'multer';
import { AuthGuard } from '../auth/auth.guard.js';
import type { Response } from 'express';
import { createReadStream } from 'node:fs';
import * as fs from 'fs';

const MAX_SIZE = 100 * 1024 * 1024; // 10 MB

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('upload')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_SIZE } }))
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_SIZE }),
          new FileTypeValidator({ fileType: /^video\// }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() data: CreateUploadDTO,
  ) {
    return await this.uploadsService.createUpload(data, file);
  }

  @Get('get-uploads')
  @UseGuards(AuthGuard)
  async getUserUploads(@Query('id') id: string) {
    return await this.uploadsService.getUserUploads(Number(id));
  }

  @Get(':id')
  async streamUpload(
    @Param('id', ParseIntPipe) id: number,
    @Headers('range') range: string | undefined,
    @Res() response: Response,
  ) {}
}
