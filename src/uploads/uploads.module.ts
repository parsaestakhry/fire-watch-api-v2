import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service.js';
import { UploadsController } from './uploads.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Ember, EmberSchema } from '../schemas/ember.schema.js';

@Module({
  providers: [UploadsService],
  controllers: [UploadsController],
  imports: [
    MongooseModule.forFeature([{ name: Ember.name, schema: EmberSchema }]),
  ],
})
export class UploadsModule {}
