import { Test, TestingModule } from '@nestjs/testing';
import { readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { UploadsService } from './uploads.service.js';

describe('UploadsService', () => {
  let service: UploadsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UploadsService],
    }).compile();

    service = module.get<UploadsService>(UploadsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('saves the uploaded file in the uploads directory with a UUID filename', async () => {
    const contents = Buffer.from('video contents');
    const file = {
      buffer: contents,
      originalname: 'recording.mp4',
      mimetype: 'video/mp4',
      size: contents.length,
    } as Express.Multer.File;

    const result = await service.createUpload(
      { upload_name: 'Recording' },
      file,
    );
    const savedPath = join(process.cwd(), result.uploadPath);

    try {
      expect(result.uploadPath).toMatch(/^uploads[\\/]([0-9a-f-]{36}\.mp4)$/i);
      await expect(readFile(savedPath)).resolves.toEqual(contents);
    } finally {
      await rm(savedPath, { force: true });
    }
  });
});
