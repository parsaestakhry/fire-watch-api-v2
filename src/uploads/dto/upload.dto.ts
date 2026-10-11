export interface UploadDTO {
  id: number;
  upload_path: string;
  upload_name: string;
  user_id: number;
  created_at: Date;
}

export interface UploadResult {
  job_id: string;
  frames: number;
  top_class: 'smoke' | 'fire ';
  overall_accuracy: number;
}
