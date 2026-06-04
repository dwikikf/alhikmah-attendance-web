import api from "@/utils/api";
import type { ClassTeacher } from "@/types/class";

export type AssignPayload = {
  teacher_id: string;
  subject: string;
  academic_year: string;
};

export const classTeacherService = {
  getClassTeachers: async (classId: string): Promise<ClassTeacher[]> => {
    const res = await api.get<{ success: boolean; data: ClassTeacher[] }>(`/classes/${classId}/teachers`);
    return res.data.data;
  },

  assignTeacher: async (classId: string, payload: AssignPayload): Promise<void> => {
    await api.post(`/classes/${classId}/teachers`, payload);
  },

  unassignTeacher: async (classId: string, teacherId: string, subject: string): Promise<void> => {
    await api.delete(`/classes/${classId}/teachers/${teacherId}`, {
      params: { subject },
    });
  },
};
