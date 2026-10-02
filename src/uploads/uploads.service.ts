import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { CreateUploadDTO } from './dto/create-upload.dto.js';
import { db } from '../db/database.js';
import { UploadDTO } from './dto/upload.dto.js';

const VIDEO_CONTENT_TYPES: Record<string, string> = {
  '.3gp': 'video/3gpp',
  '.avi': 'video/x-msvideo',
  '.m4v': 'video/x-m4v',
  '.mkv': 'video/x-matroska',
  '.mov': 'video/quicktime',
  '.mp4': 'video/mp4',
  '.mpeg': 'video/mpeg',
  '.mpg': 'video/mpeg',
  '.webm': 'video/webm',
};

@Injectable()
export class UploadsService {
  async createUpload(dto: CreateUploadDTO, file: Express.Multer.File) {
    const fileName = `${randomUUID()}${extname(file.originalname)}`;
    const uploadPath = join('uploads', fileName);
    const uploadDirectory = join(process.cwd(), 'uploads');

    const result = await db
      .insertInto('uploads')
      .values({
        upload_name: dto.upload_name,
        upload_path: uploadPath,
        user_id: Number(dto.user_id),
        created_at: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(join(uploadDirectory, fileName), file.buffer);

    return {
      result,
    };
  }

  async getUserUploads(user_id: number) {
    const results = await db
      .selectFrom('uploads')
      .selectAll()
      .where('user_id', '=', user_id)
      .execute();

    return results;
  }

  async getUploadStream(id: number) {
    const upload = await db
      .selectFrom('uploads')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirstOrThrow();

    return upload as UploadDTO
  }
}
