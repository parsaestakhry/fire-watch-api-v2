import { Injectable } from '@nestjs/common';
import { db } from '../db/database.js';
import { CreateAlertDTO } from './dto/create-alert.dto.js';

@Injectable()
export class AlertsService {
  async addAlert(createAlert: CreateAlertDTO) {
    return db
      .insertInto('alerts')
      .values({
        accuracy: createAlert.accuracy,
        job_id: createAlert.job_id,
        time: createAlert.time,
        top_class: createAlert.top_class,
        upload_name: createAlert.upload_name,
      })
      .returningAll()
      .executeTakeFirstOrThrow();
  }
}
