import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Trash2, ShieldAlert } from "lucide-react";
import { classTeacherService } from "@/services/classTeacherService";
import type { ClassTeacher, Class } from "@/types/class";
import AssignTeacherModal from "./AssignTeacherModal";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ClassTeachersPanelProps {
  classData: Class;
}

export default function ClassTeachersPanel({ classData }: ClassTeachersPanelProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [teachers, setTeachers] = useState<ClassTeacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [deleteData, setDeleteData] = useState<{ teacherId: string; subject: string } | null>(null);

  const loadTeachers = async () => {
    try {
      setIsLoading(true);
      const data = await classTeacherService.getClassTeachers(classData.id);
      setTeachers(data);
    } catch (error) {
      console.error("Failed to load teachers", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
  }, [classData.id]);

  const handleDelete = async () => {
    if (!deleteData) return;
    try {
      await classTeacherService.unassignTeacher(classData.id, deleteData.teacherId, deleteData.subject);
      toast.success("Guru muatan lokal berhasil dihapus");
      loadTeachers();
    } catch (error: any) {
      console.error("Gagal menghapus guru:", error);
    } finally {
      setDeleteData(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Daftar Pengajar</CardTitle>
          <CardDescription>
            Wali kelas dan guru muatan lokal untuk kelas ini.
          </CardDescription>
        </div>
        {isAdmin && (
          <Button
            size="sm"
            onClick={() => setIsAssignModalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Assign Guru Mapel
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center p-4">
            <span className="text-gray-500">Memuat data...</span>
          </div>
        ) : teachers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-gray-500 border rounded-lg border-dashed">
            <ShieldAlert className="w-8 h-8 mb-2 opacity-20" />
            <p>Belum ada guru yang ditugaskan</p>
          </div>
        ) : (
          <div className="space-y-3">
            {teachers.map((t) => (
              <div
                key={`${t.teacher_id}-${t.subject || "homeroom"}`}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{t.teacher_name}</p>
                    <Badge variant={t.role === "homeroom" ? "default" : "secondary"}>
                      {t.role === "homeroom" ? "Wali Kelas" : "Muatan Lokal"}
                    </Badge>
                  </div>
                  {t.subject && (
                    <p className="text-sm text-gray-500 mt-1">
                      Mata Pelajaran: <span className="font-medium text-gray-700">{t.subject}</span>
                    </p>
                  )}
                </div>
                {isAdmin && t.role === "subject_teacher" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() =>
                      setDeleteData({ teacherId: t.teacher_id, subject: t.subject })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <AssignTeacherModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        classId={classData.id}
        academicYear={classData.academic_year}
        onSuccess={loadTeachers}
      />

      <AlertDialog open={!!deleteData} onOpenChange={(open: boolean) => !open && setDeleteData(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Guru Muatan Lokal?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus tugas mengajar ini? Aksi ini
              tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
