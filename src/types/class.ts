/**
 * Class Type Definitions
 * Matches PRD database schema and API responses
 */

/** Class record from API */
export interface Class {
  id: string;
  room_name: string;
  grade: number;
  section: number | null;
  display_name: string;
  teacher_id: string;
  teacher_name: string;
  academic_year: string;
  capacity: number;
  student_count: number;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentEnrollment {
  id: string;
  student_id: string;
  student_name: string;
  class_id: string;
  class_display: string;
  academic_year: string;
  enrolled_at: string;
  ended_at: string | null;
  end_reason: 'promoted' | 'transferred' | 'graduated' | 'dropped' | null;
}

export interface ClassTeacher {
  id: string;
  teacher_id: string;
  teacher_name: string;
  class_id: string;
  class_display: string;
  subject: string;
  role: 'homeroom' | 'subject_teacher';
  academic_year: string;
}

export interface PromoteItem {
  student_id: string;
  student_name: string;
  current_class_id: string;
  target_class_id: string;
}

/** Create class DTO */
export interface CreateClassDto {
  room_name: string;
  grade: number;
  section?: number;
  teacher_id: string;
  academic_year: string;
  capacity?: number;
  description?: string;
}

/** Update class DTO */
export interface UpdateClassDto {
  room_name?: string;
  grade?: number;
  section?: number;
  teacher_id?: string;
  capacity?: number;
  description?: string;
}

/** Class query parameters */
export interface ClassQueryParams {
  academic_year?: string;
  teacher_id?: string;
  page?: number;
  limit?: number;
}

/** Class with student list (detail view) */
export interface ClassDetail extends Class {
  students: Array<{
    id: string;
    nisn: string;
    full_name: string;
    qr_code_data: string;
    attendance_today: string | null;
    scanned_at: string | null;
  }>;
}
