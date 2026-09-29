import { Injectable } from '@nestjs/common';
import { DB } from '../db/db.js';
import { CreateUploadDTO } from './dto/create-upload.dto.js';
import type { Multer } from 'multer';

@Injectable()
export class UploadsService {
  async createUpload(dto: CreateUploadDTO, file: Multer) {
    
  }
}
