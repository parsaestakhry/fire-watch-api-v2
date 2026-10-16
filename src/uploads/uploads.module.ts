import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service.js';
import { UploadsController } from './uploads.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Ember, EmberSchema } from '../schemas/ember.schema.js';
import { AlertsModule } from '../alerts/alerts.module.js';

@Module({
  providers: [UploadsService],
  controllers: [UploadsController],
  imports: [
    MongooseModule.forFeature([{ name: Ember.name, schema: EmberSchema }]),
    AlertsModule,
  ],
})
export class UploadsModule {}
