import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EmberDocument = HydratedDocument<Ember>;

@Schema()
export class Ember {
  @Prop()
  upload_id: number;

  @Prop()
  upload_name: string;

  @Prop()
  file_name: string;

  @Prop()
  job_id: string;

  @Prop()
  frames: number;

  @Prop()
  top_class: string;

  @Prop()
  overall_accuracy: number;
}

export const EmberSchema = SchemaFactory.createForClass(Ember);
