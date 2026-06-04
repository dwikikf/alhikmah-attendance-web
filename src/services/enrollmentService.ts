import api from "@/utils/api";
import type { StudentEnrollment } from "@/types/class";

export type PromotePayload = {
  academic_year: string;
  items: { student_id: string; target_class_id: string }[];
};

export type TransferPayload = {
  from_class_id: string;
  to_class_id: string;
  academic_year: string;
};

export const enrollmentService = {
  getClassEnrollments: async (classId: string): Promise<StudentEnrollment[]> => {
    const res = await api.get<{ success: boolean; data: StudentEnrollment[] }>(`/classes/${classId}/enrollments`);
    return res.data.data;
  },

  getStudentEnrollmentHistory: async (studentId: string): Promise<StudentEnrollment[]> => {
    const res = await api.get<{ success: boolean; data: StudentEnrollment[] }>(`/students/${studentId}/enrollments`);
    return res.data.data;
  },

  promoteClass: async (classId: string, payload: PromotePayload): Promise<{ promoted_count: number }> => {
    const res = await api.post<{ success: boolean; data: { promoted_count: number } }>(`/classes/${classId}/promote`, payload);
    return res.data.data;
  },

  transferStudent: async (studentId: string, payload: TransferPayload): Promise<void> => {
    await api.post(`/students/${studentId}/transfer`, payload);
  },
};
