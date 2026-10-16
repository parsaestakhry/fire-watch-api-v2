export interface CreateAlertDTO {
  accuracy: number;
  job_id: string;
  time: Date;
  top_class: 'smoke' | 'fire';
  upload_name: string;
}
