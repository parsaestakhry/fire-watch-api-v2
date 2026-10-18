import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Req,
  NotFoundException,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { CreateUploadDTO } from './dto/create-upload.dto.js';
import { UploadsService } from './uploads.service.js';
import type { Multer } from 'multer';
import { AuthGuard } from '../auth/auth.guard.js';
import type { Request, Response } from 'express';
import { createReadStream, existsSync, statSync } from 'node:fs';
import * as fs from 'fs';
import { join } from 'node:path';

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
  async getUserUploads(@Query('id', ParseIntPipe) id: number) {
    return await this.uploadsService.getUserUploads(id);
  }

  @Get('/:id')
  async streamUpload(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = await this.uploadsService.getUploadStream(id);

    const path = join(process.cwd(), result.upload_path);

    if (!existsSync(path)) {
      throw new NotFoundException();
    }

    const { size } = statSync(path);
    const range = req.headers.range;

    if (!range) {
      res.writeHead(200, {
        'content-type': 'video/mp4',
        'content-length': size,
      });

      return createReadStream(path).pipe(res);
    }

    const [s, e] = range.replace('bytes=', '').split('-');
    const start = parseInt(s, 10);
    const end = e ? parseInt(e, 10) : size - 1;

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': 'video/mp4',
    });
    createReadStream(path, { start, end }).pipe(res);
  }

  @Post('process-video/:id')
  async processVideo(@Param('id', ParseIntPipe) id: number) {
    return await this.uploadsService.processVideo(id);
  }

  @Get('processed-video/:job_id')
  async returnProcessedVideo(
    @Param('job_id') jobId: string,
    @Res() res: Response,
  ) {
    const video = await this.uploadsService.returnProcessedVideo(jobId);
    res.set({
      'Content-Type': 'video/mp4',
      'Content-Disposition': `inline; filename="${jobId}_annotated.mp4"`,
      'Content-Length': video.length,
    });
    return res.send(video);
  }

  @Get('/get-upload-jobs/:id')
  async getUploadJobs(@Param('id', ParseIntPipe) id: number) {
    console.log('hello');
    return await this.uploadsService.getUploadJobs(id);
  }
}
