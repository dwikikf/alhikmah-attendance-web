import { useState, useMemo, useEffect } from "react";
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
import { Loader2, AlertTriangle, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useClassStudents, useClasses } from "@/queries/useClassQuery";
import { enrollmentService, type PromotePayload } from "@/services/enrollmentService";
import type { Class } from "@/types/class";

interface PromoteClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  classData: Class;
  onSuccess: () => void;
}

export default function PromoteClassModal({
  isOpen,
  onClose,
  classData,
  onSuccess,
}: PromoteClassModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [targetAcademicYear, setTargetAcademicYear] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [targetClassSelections, setTargetClassSelections] = useState<Record<string, string>>({});

  // 1. Fetch current students
  const { data: students, isLoading: isLoadingStudents } = useClassStudents(classData.id, { enabled: isOpen });

  // 2. Fetch target classes
  const { data: targetClassesData, isLoading: isLoadingClasses } = useClasses(
    { academic_year: targetAcademicYear, limit: 100 },
    { enabled: step >= 2 && !!targetAcademicYear }
  );

  const targetClasses = targetClassesData?.data || [];

  // 3. Compute default target classes
  const defaultTargetClassId = useMemo(() => {
    if (!targetClasses.length) return "";
    const nextGrade = classData.grade + 1;
    const match = targetClasses.find(
      (c) =>
        c.room_name === classData.room_name &&
        c.grade === nextGrade &&
        c.section === classData.section
    );
    return match ? match.id : "";
  }, [targetClasses, classData]);

  // Set default selection when entering step 2
  useEffect(() => {
    if (step === 2 && students) {
      const initialSelections: Record<string, string> = {};
      students.forEach((student: any) => {
        initialSelections[student.id] = defaultTargetClassId;
      });
      setTargetClassSelections(initialSelections);
    }
  }, [step, students, defaultTargetClassId]);

  const handleNextStep1 = () => {
    if (!targetAcademicYear) {
      toast.error("Tahun ajaran tujuan harus diisi");
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    // Validate that all students have a target class selected
    const unselected = students?.find((s: any) => !targetClassSelections[s.id]);
    if (unselected) {
      toast.error("Semua siswa harus memiliki kelas tujuan yang dipilih");
      return;
    }
    setStep(3);
  };

  const handleSubmit = async () => {
    if (!students) return;

    try {
      setIsSubmitting(true);
      const payload: PromotePayload = {
        academic_year: targetAcademicYear,
        items: students.map((s: any) => ({
          student_id: s.id,
          target_class_id: targetClassSelections[s.id],
        })),
      };

      await enrollmentService.promoteClass(classData.id, payload);
      toast.success("Siswa berhasil dipromosikan (naik kelas)");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Gagal melakukan promote:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setTargetAcademicYear("");
    setTargetClassSelections({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Naik Kelas (Promote) - {classData.display_name}</DialogTitle>
          <DialogDescription>
            {step === 1 && "Langkah 1: Tentukan Tahun Ajaran tujuan"}
            {step === 2 && "Langkah 2: Review kelas tujuan per siswa"}
            {step === 3 && "Langkah 3: Konfirmasi akhir"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2">
          {step === 1 && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="academic_year">Tahun Ajaran Tujuan</Label>
                <Input
                  id="academic_year"
                  placeholder="Contoh: 2027/2028"
                  value={targetAcademicYear}
                  onChange={(e) => setTargetAcademicYear(e.target.value)}
                />
              </div>
              <div className="bg-blue-50 text-blue-800 p-3 rounded-md text-sm">
                Pastikan Anda sudah membuat kelas-kelas baru untuk tahun ajaran tujuan sebelum melakukan proses ini.
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 py-4">
              {isLoadingClasses || isLoadingStudents ? (
                <div className="flex justify-center p-4">
                  <Loader2 className="animate-spin text-muted-foreground w-6 h-6" />
                </div>
              ) : (
                <>
                  <div className="bg-yellow-50 text-yellow-800 p-3 rounded-md text-sm flex gap-2 items-start">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <p>
                      Tindakan ini tidak dapat dibatalkan. Pastikan semua kelas tujuan sudah dibuat sebelum promote.
                    </p>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-4 py-2 font-medium text-gray-700">NISN</th>
                          <th className="px-4 py-2 font-medium text-gray-700">Nama Siswa</th>
                          <th className="px-4 py-2 font-medium text-gray-700 w-[250px]">Kelas Tujuan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {students?.map((student: any) => (
                          <tr key={student.id} className="bg-white">
                            <td className="px-4 py-3">{student.nisn}</td>
                            <td className="px-4 py-3 font-medium">{student.full_name}</td>
                            <td className="px-4 py-3">
                              <Select
                                value={targetClassSelections[student.id] || ""}
                                onValueChange={(val) =>
                                  setTargetClassSelections((prev) => ({ ...prev, [student.id]: val }))
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Pilih Kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                  {targetClasses.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                      {c.display_name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 py-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-100 mb-2">
                <AlertTriangle className="w-8 h-8 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Konfirmasi Proses Naik Kelas</h3>
                <p className="text-gray-600">
                  <span className="font-bold text-gray-900">{students?.length} siswa</span> akan dipromosikan dari{" "}
                  <span className="font-bold text-gray-900">{classData.display_name} ({classData.academic_year})</span> ke Tahun Ajaran{" "}
                  <span className="font-bold text-gray-900">{targetAcademicYear}</span>.
                </p>
              </div>
              <p className="text-sm text-red-600">Data absensi tahun sebelumnya akan tetap tersimpan, namun siswa akan dipindahkan ke kelas yang baru.</p>
            </div>
          )}
        </div>

        <DialogFooter className="mt-4 border-t pt-4">
          <Button variant="outline" onClick={step === 1 ? handleClose : () => setStep((s) => (s - 1) as any)} disabled={isSubmitting}>
            {step === 1 ? "Batal" : "Kembali"}
          </Button>

          {step === 1 && (
            <Button onClick={handleNextStep1} disabled={!targetAcademicYear}>
              Lanjut <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {step === 2 && (
            <Button onClick={handleNextStep2} disabled={isLoadingClasses || isLoadingStudents || targetClasses.length === 0}>
              Lanjut <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {step === 3 && (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Konfirmasi Promote
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
