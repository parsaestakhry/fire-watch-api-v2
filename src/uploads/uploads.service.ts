import {
  BadRequestException,
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { CreateUploadDTO } from './dto/create-upload.dto.js';
import { db } from '../db/database.js';
import { UploadDTO, UploadResult } from './dto/upload.dto.js';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import type { Connection, Model } from 'mongoose';
import { Ember } from '../schemas/ember.schema.js';
import { AlertsService } from '../alerts/alerts.service.js';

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
  constructor(
    @InjectModel(Ember.name) private emberModel: Model<Ember>,
    alertsService: AlertsService,
  ) {}
  async createUpload(dto: CreateUploadDTO, file: Express.Multer.File) {
    const userId = Number(dto.user_id);
    if (!Number.isSafeInteger(userId)) {
      throw new BadRequestException('user_id must be an integer');
    }

    const fileName = `${randomUUID()}${extname(file.originalname)}`;
    const uploadPath = join('uploads', fileName);
    const uploadDirectory = join(process.cwd(), 'uploads');

    const result = await db
      .insertInto('uploads')
      .values({
        upload_name: dto.upload_name,
        upload_path: uploadPath,
        user_id: userId,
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

    if (results.length === 0) {
      return results;
    }

    const uploadIds = results.map((upload) => upload.id);
    const jobs = await db
      .selectFrom('jobs')
      .select(['job_id', 'upload_id'])
      .where('upload_id', 'in', uploadIds)
      .execute();
    const jobIds = jobs.map((job) => job.job_id);
    const emberResults = jobIds.length
      ? await this.emberModel.find({ job_id: { $in: jobIds } }).exec()
      : [];
    const resultsByJobId = new Map(
      emberResults.map((emberResult) => [emberResult.job_id, emberResult]),
    );

    return results.map((upload) => ({
      ...upload,
      jobs: jobs
        .filter((job) => job.upload_id === upload.id)
        .map((job) => resultsByJobId.get(job.job_id) ?? { job_id: job.job_id }),
    }));
  }

  async getUploadStream(id: number) {
    const upload = await db
      .selectFrom('uploads')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirstOrThrow();

    return upload as UploadDTO;
  }

  async processVideo(id: number) {
    const upload = await db
      .selectFrom('uploads')
      .select(['upload_path', 'upload_name'])
      .where('id', '=', id)
      .executeTakeFirstOrThrow();

    const pythonApiUrl = process.env.PYTHON_API_URL;
    if (!pythonApiUrl) {
      throw new InternalServerErrorException(
        'PYTHON_API_URL is not configured',
      );
    }

    const uploadFileName = basename(upload.upload_path.replace(/\\/g, '/'));
    const inputBuffer = await readFile(join(process.cwd(), upload.upload_path));
    const extension = extname(uploadFileName).toLowerCase();

    const formData = new FormData();
    formData.append(
      'file',
      new Blob([inputBuffer], {
        type: VIDEO_CONTENT_TYPES[extension] ?? 'application/octet-stream',
      }),
      uploadFileName,
    );

    const response = await fetch(`${pythonApiUrl}/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new BadGatewayException(
        `Python video API returned status ${response.status}`,
      );
    }

    const jobId = response.headers.get('x-job-id');
    const resultsUrl = response.headers.get('x-results-url');
    if (!jobId || !resultsUrl) {
      const directResults: unknown = await response
        .clone()
        .json()
        .catch(() => null);
      if (
        typeof directResults === 'object' &&
        directResults !== null &&
        'job_id' in directResults &&
        typeof directResults.job_id === 'string' &&
        'frames' in directResults &&
        typeof directResults.frames === 'number'
      ) {
        await this.saveJob(directResults.job_id, id);
        return await this.emberModel.create({
          ...(directResults as UploadResult),
          upload_id: id,
          upload_name: upload.upload_name,
          file_name: uploadFileName,
        });
      }

      throw new BadGatewayException('Python API response missing job headers');
    }

    // response body is the annotated MP4, not JSON
    const outputBuffer = Buffer.from(await response.arrayBuffer());
    const outputPath = join('uploads', `${jobId}_detected.mp4`);
    await writeFile(join(process.cwd(), outputPath), outputBuffer);

    const resultsRes = await fetch(new URL(resultsUrl, pythonApiUrl));
    if (!resultsRes.ok) {
      throw new BadGatewayException(
        `Python results API returned status ${resultsRes.status}`,
      );
    }
    const results = (await resultsRes.json()) as unknown as UploadResult;

    console.log(results);

    await this.saveJob(results.job_id, id);

    return await this.emberModel.create({
      ...results,
      upload_id: id,
      upload_name: upload.upload_name,
      file_name: uploadFileName,
    });
  }

  private async saveJob(jobId: string, uploadId: number) {
    return db
      .insertInto('jobs')
      .values({ job_id: jobId, upload_id: uploadId })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  private async saveAlert() {}

  async returnProcessedVideo(job_id: string): Promise<Buffer> {
    const pythonApiUrl = process.env.PYTHON_API_URL;
    if (!pythonApiUrl) {
      throw new InternalServerErrorException(
        'PYTHON_API_URL is not configured',
      );
    }

    const response = await fetch(
      `${pythonApiUrl.replace(/\/+$/, '')}/video/${encodeURIComponent(job_id)}`,
    );

    if (response.status === 404) {
      throw new NotFoundException('Processed video not found');
    }
    if (!response.ok) {
      throw new BadGatewayException(
        `Python video API returned status ${response.status}`,
      );
    }

    return Buffer.from(await response.arrayBuffer());
  }

  async getUploadJobs(upload_id: number) {
    const jobs = await db
      .selectFrom('jobs')
      .select('job_id')
      .where('upload_id', '=', upload_id)
      .execute();

    const jobIds = jobs.map((job) => String(job.job_id).replace(/-/g, ''));

    return await this.emberModel
      .find({ job_id: { $in: jobIds } })
      .sort({ _id: -1 })
      .exec();
  }
}
