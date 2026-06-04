import { useState } from "react";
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
import { Loader2, ArrowRightLeft } from "lucide-react";
import { toast } from "sonner";
import { useClasses } from "@/queries/useClassQuery";
import { enrollmentService } from "@/services/enrollmentService";
import type { Class } from "@/types/class";

interface TransferStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any; // Use appropriate type if available
  currentClass: Class;
  onSuccess: () => void;
}

export default function TransferStudentModal({
  isOpen,
  onClose,
  student,
  currentClass,
  onSuccess,
}: TransferStudentModalProps) {
  const [targetClassId, setTargetClassId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: classesData, isLoading: isLoadingClasses } = useClasses(
    { academic_year: currentClass.academic_year, limit: 100 },
    { enabled: isOpen }
  );

  const availableClasses = (classesData?.data || []).filter(
    (c) => c.id !== currentClass.id
  );

  const handleSubmit = async () => {
    if (!targetClassId) {
      toast.error("Pilih kelas tujuan");
      return;
    }

    try {
      setIsSubmitting(true);
      await enrollmentService.transferStudent(student.id, {
        from_class_id: currentClass.id,
        to_class_id: targetClassId,
        academic_year: currentClass.academic_year,
      });

      toast.success("Siswa berhasil dipindahkan");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Gagal memindahkan siswa:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pindah Kelas (Transfer Siswa)</DialogTitle>
          <DialogDescription>
            Pindahkan siswa ke seksi/kelas lain di tahun ajaran yang sama.
          </DialogDescription>
        </DialogHeader>

        {student && (
          <div className="space-y-4 py-2">
            <div className="bg-gray-50 p-3 rounded-lg border">
              <p className="font-medium text-gray-900">{student.full_name}</p>
              <p className="text-sm text-gray-500">NISN: {student.nisn}</p>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="text-center p-2 bg-gray-100 rounded flex-1">
                <span className="block text-gray-500 mb-1">Dari Kelas</span>
                <span className="font-medium">{currentClass.display_name}</span>
              </div>
              <div className="px-4 text-gray-400">
                <ArrowRightLeft className="w-5 h-5" />
              </div>
              <div className="text-center p-2 bg-blue-50 text-blue-900 rounded flex-1 border border-blue-100">
                <span className="block text-blue-500 mb-1">Ke Kelas</span>
                <span className="font-medium">
                  {targetClassId
                    ? availableClasses.find((c) => c.id === targetClassId)?.display_name
                    : "Pilih..."}
                </span>
              </div>
            </div>

            <div className="space-y-2 mt-4">
              <Label>Kelas Tujuan</Label>
              <Select
                value={targetClassId}
                onValueChange={setTargetClassId}
                disabled={isSubmitting || isLoadingClasses}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      isLoadingClasses ? "Memuat..." : "Pilih Kelas Tujuan"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableClasses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.display_name}
                    </SelectItem>
                  ))}
                  {availableClasses.length === 0 && (
                    <div className="p-2 text-sm text-gray-500 text-center">
                      Tidak ada kelas lain di tahun ajaran ini
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tahun Ajaran</Label>
              <Input value={currentClass.academic_year} disabled readOnly />
            </div>

            <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded border border-orange-100">
              Siswa akan keluar dari kelas saat ini dan masuk ke kelas tujuan.
              History absensi di kelas lama tetap tersimpan.
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!targetClassId || isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Transfer Siswa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
