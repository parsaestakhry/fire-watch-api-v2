import { Injectable } from '@nestjs/common';
import { CreateUploadDTO } from './dto/create-upload.dto.js';
import type { Multer } from 'multer';

@Injectable()
export class UploadsService {
  async createUpload(dto: CreateUploadDTO, file: Express.Multer.File) {
    console.log(file);
    console.log(dto.upload_name);

    return {
      name: dto.upload_name,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };
  }
}
