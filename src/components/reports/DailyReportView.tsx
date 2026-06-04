import { useState } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Calendar as CalendarIcon, Loader2, Search, RefreshCw } from "lucide-react";
import { useDailyReport, useRefreshDailyReport } from "@/queries/useReportQuery";
import { toast } from "sonner";
import { useClasses } from "@/queries/useClassQuery";
import { classTeacherService } from "@/services/classTeacherService";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import DataTable from "@/components/common/DataTable";
import AttendanceStatusBadge from "@/components/attendance/AttendanceStatus";
import ReportExporter from "./ReportExporter";
import AttendanceChart from "./AttendanceChart";
import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/types";

export default function DailyReportView() {
  const [date, setDate] = useState<Date>(new Date());
  const [classId, setClassId] = useState<string>("");
  const [subject, setSubject] = useState<string>("Reguler");
  const [academicYear, setAcademicYear] = useState<string>("");

  const { user } = useAuth();
  const { data: classesData } = useClasses();
  
  const availableClasses = classesData?.data?.filter(c => {
    if (user?.role === "admin") return true;
    return c.teacher_id === user?.id;
  }) || [];

  const selectedClass = availableClasses.find(c => c.id === classId);
  const className = selectedClass ? selectedClass.display_name : classId;

  // Extract unique academic years
  const academicYears = Array.from(new Set(availableClasses.map(c => c.academic_year).filter(Boolean))).sort().reverse();
  
  if (academicYears.length > 0 && !academicYear && selectedClass) {
    setAcademicYear(selectedClass.academic_year);
  } else if (academicYears.length > 0 && !academicYear) {
    setAcademicYear(academicYears[0]);
  }

  // Fetch subjects for selected class
  const { data: teachersData } = useQuery({
    queryKey: ["classTeachers", classId],
    queryFn: () => classTeacherService.getClassTeachers(classId),
    enabled: !!classId,
  });

  const subjects = Array.from(new Set(teachersData?.map(t => t.subject).filter(Boolean))) || [];

  // Fetch report data
  const {
    data: report,
    isLoading,
    error,
  } = useDailyReport({
    class_id: classId,
    date: format(date, "yyyy-MM-dd"),
    subject: subject === "Reguler" ? undefined : subject,
    academic_year: academicYear || undefined,
  });

  const { mutate: refreshReport, isPending: isRefreshing } = useRefreshDailyReport();

  const handleRefresh = () => {
    if (!classId || !date) return;
    refreshReport({ class_id: classId, date: format(date, "yyyy-MM-dd"), subject: subject === "Reguler" ? undefined : subject, academic_year: academicYear || undefined }, {
      onSuccess: () => {
        toast.success("Data laporan berhasil diperbarui");
      },
      onError: () => {
        toast.error("Gagal memperbarui data laporan");
      }
    });
  };

  const columns = [
    { key: "nisn", header: "NISN" },
    { key: "student_name", header: "Nama Siswa", sortable: true },
    {
      key: "status",
      header: "Status",
      cell: (row: any) => (
        <AttendanceStatusBadge status={row.status as AttendanceStatus} />
      ),
    },
    {
      key: "scanned_at",
      header: "Waktu Absen",
      cell: (row: any) =>
        row.scanned_at ? format(new Date(row.scanned_at), "HH:mm") : "-",
    },
    {
      key: "is_manual",
      header: "Metode",
      cell: (row: any) => (
        <span className="text-xs text-muted-foreground">
          {row.is_manual ? "Manual" : "QR Scan"}
        </span>
      ),
    },
  ];

  const summaryChartData = report && report.summary
    ? [
        {
          date: format(date, "dd MMM", { locale: id }),
          hadir: report.summary.hadir || 0,
          izin: report.summary.izin || 0,
          sakit: report.summary.sakit || 0,
          tanpa_keterangan: report.summary.tanpa_keterangan || 0,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-muted/30 p-4 rounded-lg border flex-wrap">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={classId}
            onValueChange={(val) => setClassId(val || "")}
          >
            <SelectTrigger className="w-45 bg-background">
              <SelectValue placeholder="Pilih Kelas" />
            </SelectTrigger>
            <SelectContent>
              {availableClasses.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.display_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={academicYear}
            onValueChange={(val) => setAcademicYear(val || "")}
          >
            <SelectTrigger className="w-36 bg-background">
              <SelectValue placeholder="Tahun Ajaran" />
            </SelectTrigger>
            <SelectContent>
              {academicYears.map((year) => (
                <SelectItem key={year} value={year}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={subject}
            onValueChange={(val) => setSubject(val || "Reguler")}
          >
            <SelectTrigger className="w-40 bg-background">
              <SelectValue placeholder="Jenis Absensi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Reguler">Reguler</SelectItem>
              {subjects.map((sub) => (
                <SelectItem key={sub} value={sub as string}>{sub as string}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-60 justify-start text-left font-normal bg-background",
                  !date && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? (
                  format(date, "EEEE, dd MMMM yyyy", { locale: id })
                ) : (
                  <span>Pilih tanggal</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="sm:ml-auto flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            disabled={!classId || !date || isRefreshing || isLoading}
            className="bg-background"
          >
            <RefreshCw className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")} />
            Perbarui
          </Button>
          <ReportExporter
            reportType="harian"
            classId={classId}
            date={format(date, "yyyy-MM-dd")}
            filename={`Laporan_${subject.replace(/\s+/g, '_')}_Harian_${className.replace(/\s+/g, '_')}_${academicYear.replace(/\//g, '-')}`}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="mt-4 text-muted-foreground text-sm">
            Memuat laporan harian...
          </p>
        </div>
      ) : error ? (
        <div className="p-6 text-center border border-red-200 bg-red-50 text-red-600 rounded-lg">
          Terjadi kesalahan saat memuat data.
        </div>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-gray-900">
              Laporan {subject} &mdash; {className} &mdash; {academicYear}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Ringkasan</CardTitle>
                <CardDescription>
                  Persentase:{" "}
                  <span className="font-semibold text-foreground">
                    {Number(report?.summary?.hadir_percentage ?? 0).toFixed(2)}%
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="bg-emerald-50 text-emerald-700 rounded-lg p-3">
                    <p className="text-2xl font-bold">{report?.summary?.hadir ?? 0}</p>
                    <p className="text-xs">Hadir</p>
                  </div>
                  <div className="bg-blue-50 text-blue-700 rounded-lg p-3">
                    <p className="text-2xl font-bold">{report?.summary?.izin ?? 0}</p>
                    <p className="text-xs">Izin</p>
                  </div>
                  <div className="bg-amber-50 text-amber-700 rounded-lg p-3">
                    <p className="text-2xl font-bold">{report?.summary?.sakit ?? 0}</p>
                    <p className="text-xs">Sakit</p>
                  </div>
                  <div className="bg-red-50 text-red-700 rounded-lg p-3">
                    <p className="text-2xl font-bold">
                      {report?.summary?.tanpa_keterangan ?? 0}
                    </p>
                    <p className="text-xs">Alpa</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Visualisasi</CardTitle>
              </CardHeader>
              <CardContent>
                <AttendanceChart
                  data={summaryChartData}
                  type="bar"
                  height={200}
                />
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-lg">Data Absensi Siswa</CardTitle>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={columns}
                  data={report.records || []}
                  searchKey="student_name"
                  searchPlaceholder="Cari nama siswa..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
        </div>
      ) : (
        <div className="flex items-center justify-center py-12 border border-dashed rounded-lg bg-muted/10 text-muted-foreground">
          Tidak ada data laporan untuk tanggal ini
        </div>
      )}
    </div>
  );
}
