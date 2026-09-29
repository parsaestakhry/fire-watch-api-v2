import { Injectable } from '@nestjs/common';
import { DB } from '../db/db.js';
import { CreateUploadDTO } from './dto/create-upload.dto.js';

@Injectable()
export class UploadsService {
  async createUpload(dto: CreateUploadDTO) {

    
  }
}
