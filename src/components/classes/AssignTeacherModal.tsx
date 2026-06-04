import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { classTeacherService } from "@/services/classTeacherService";
import { useUsers } from "@/queries/useUserQuery";

const assignSchema = z.object({
  teacher_id: z.string().min(1, "Guru wajib dipilih"),
  subject: z.string().trim().min(1, "Mapel wajib diisi"),
  academic_year: z.string().min(1, "Tahun ajaran wajib diisi"),
});

type AssignFormValues = z.infer<typeof assignSchema>;

interface AssignTeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  academicYear: string;
  onSuccess: () => void;
}

export default function AssignTeacherModal({
  isOpen,
  onClose,
  classId,
  academicYear,
  onSuccess,
}: AssignTeacherModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: usersData, isLoading: isLoadingUsers } = useUsers({
    role: "teacher",
    is_active: true,
  });

  const teachers = usersData?.data || [];

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<AssignFormValues>({
    resolver: zodResolver(assignSchema),
    defaultValues: {
      teacher_id: "",
      subject: "",
      academic_year: academicYear,
    },
  });

  const onSubmit = async (data: AssignFormValues) => {
    try {
      setIsSubmitting(true);
      await classTeacherService.assignTeacher(classId, data);
      toast.success("Guru muatan lokal berhasil ditugaskan");
      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Gagal menugaskan guru muatan lokal:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Guru Muatan Lokal</DialogTitle>
          <DialogDescription>
            Pilih guru dan masukkan nama mata pelajaran untuk ditugaskan di
            kelas ini.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="teacher_id">Pilih Guru</Label>
            <Select
              value={watch("teacher_id")}
              onValueChange={(val) =>
                setValue("teacher_id", val, { shouldValidate: true })
              }
              disabled={isSubmitting || isLoadingUsers}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    isLoadingUsers ? "Memuat..." : "Pilih guru pengajar"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {teachers.map((teacher) => (
                  <SelectItem key={teacher.id} value={teacher.id}>
                    {teacher.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.teacher_id && (
              <p className="text-xs text-red-500">
                {errors.teacher_id.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Mata Pelajaran (Subject)</Label>
            <Input
              id="subject"
              {...register("subject")}
              disabled={isSubmitting}
              placeholder="Contoh: PJOK, Bahasa Arab, Seni Budaya"
            />
            {errors.subject && (
              <p className="text-xs text-red-500">{errors.subject.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="academic_year">Tahun Ajaran</Label>
            <Input
              id="academic_year"
              {...register("academic_year")}
              disabled={isSubmitting}
              readOnly
            />
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign Guru
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
