## Relevant Files

### New Files
- `src/services/classTeacherService.ts` - API call untuk manage guru muatan lokal (assign, unassign, list).
- `src/services/enrollmentService.ts` - API call untuk promote dan transfer siswa.
- `src/components/classes/ClassTeachersPanel.tsx` - Panel manage guru muatan lokal di detail kelas.
- `src/components/classes/AssignTeacherModal.tsx` - Modal form assign guru muatan lokal.
- `src/components/classes/PromoteClassModal.tsx` - Modal promote naik kelas dengan tabel per-siswa.
- `src/components/classes/TransferStudentModal.tsx` - Modal transfer pindah seksi/kelas.

### Modified Files
- `src/services/classService.ts` - Update type Class (ganti `class_name` → `room_name, grade, section, display_name`). Tambah fungsi `promoteClass` dan `transferStudent`.
- `src/services/reportService.ts` - Update agar support filter `subject` dan `academic_year`.
- `src/components/reports/` - Update filter laporan dengan dropdown subject dan academic year.
- `src/types/` - Update type `Class` dan tambah type baru `StudentEnrollment`, `ClassTeacher`, `PromoteItem`.

### Notes
- **Display name kelas** sekarang digenerate di backend: field `display_name` ada di response API, contoh: `"Kelas 1 Aqoba"` atau `"Kelas 1 Madinah 1"`. Frontend cukup tampilkan `class.display_name`.
- **Promote — bukan bulk flat:** Modal promote menampilkan tabel per-siswa. Setiap siswa punya dropdown "Kelas Tujuan". Default: kelas dengan `room_name` sama, `grade+1`, `section` sama. Admin bisa ubah individual sebelum confirm.
- **Transfer:** Berbeda dari promote — grade tidak berubah, hanya pindah seksi/kelas dalam TA yang sama maupun beda TA.
- Semua endpoint terkait `class_teachers`, promote, dan transfer hanya bisa diakses **admin**.
- Subject adalah free-text input — admin bisa input nama mapel apapun (`"PJOK"`, `"Bahasa Arab"`, `"Seni Budaya"`).
- Filter laporan by subject: `"Reguler"` = absensi tanpa subject, nama mapel = absensi muatan lokal.
- Gunakan `bun test` atau `npx vitest` untuk unit test.

---

## Instructions for Completing Tasks

**IMPORTANT:** As you complete each task, you must check it off in this markdown file by changing `- [ ]` to `- [x]`. This helps track progress and ensures you don't skip any steps.

Update the file after completing each sub-task, not just after completing an entire parent task.

---

## Tasks

- [ ] 0.0 Create feature branch
  - [ ] 0.1 Buat dan checkout branch baru: `git checkout -b feature/class-management-v2`

- [ ] 1.0 Update Types — Schema Baru
  - [ ] 1.1 Update type `Class` di `src/types/` (atau di mana type saat ini berada):
    - Hapus field `class_name: string`
    - Tambah: `room_name: string`, `grade: number`, `section: number | null`, `display_name: string`
    - `display_name` adalah computed dari backend, cukup tampilkan langsung
  - [ ] 1.2 Tambah type baru:
    ```typescript
    type StudentEnrollment = {
      id: string;
      studentID: string;
      studentName: string;
      classID: string;
      classDisplay: string;
      academicYear: string;
      enrolledAt: string;
      endedAt: string | null;
      endReason: 'promoted' | 'transferred' | 'graduated' | 'dropped' | null;
    };

    type ClassTeacher = {
      id: string;
      teacherID: string;
      teacherName: string;
      classID: string;
      classDisplay: string;
      subject: string;
      role: 'homeroom' | 'subject_teacher';
      academicYear: string;
    };

    type PromoteItem = {
      studentID: string;
      studentName: string;
      currentClassID: string;
      targetClassID: string; // default: kelas room_name sama, grade+1, section sama
    };
    ```
  - [ ] 1.3 Update semua komponen yang menggunakan `class.class_name` → ganti ke `class.display_name`

- [ ] 2.0 Service Layer — Enrollment, Class Teacher, Promote, Transfer
  - [ ] 2.1 Buat `src/services/enrollmentService.ts`:
    - `getClassEnrollments(classID: string): Promise<StudentEnrollment[]>` — `GET /classes/:class_id/enrollments`
    - `getStudentEnrollmentHistory(studentID: string): Promise<StudentEnrollment[]>` — `GET /students/:student_id/enrollments`
    - `promoteClass(classID: string, payload: PromotePayload): Promise<{ promotedCount: number }>` — `POST /classes/:class_id/promote`
      ```typescript
      type PromotePayload = {
        academic_year: string;
        items: { student_id: string; target_class_id: string }[];
      };
      ```
    - `transferStudent(studentID: string, payload: TransferPayload): Promise<void>` — `POST /students/:student_id/transfer`
      ```typescript
      type TransferPayload = {
        from_class_id: string;
        to_class_id: string;
        academic_year: string;
      };
      ```
  - [ ] 2.2 Buat `src/services/classTeacherService.ts`:
    - `getClassTeachers(classID: string): Promise<ClassTeacher[]>` — `GET /classes/:class_id/teachers`
    - `assignTeacher(classID: string, payload: AssignPayload): Promise<void>` — `POST /classes/:class_id/teachers`
      ```typescript
      type AssignPayload = { teacher_id: string; subject: string; academic_year: string };
      ```
    - `unassignTeacher(classID: string, teacherID: string, subject: string): Promise<void>` — `DELETE /classes/:class_id/teachers/:teacher_id?subject=xxx`
  - [ ] 2.3 Update `src/services/classService.ts`:
    - Ganti semua referensi `class_name` → gunakan `display_name` untuk tampilan, `room_name/grade/section` untuk form input
    - Pastikan fungsi `createClass` dan `updateClass` mengirim `{ room_name, grade, section }` bukan `class_name`
  - [ ] 2.4 Update `src/services/reportService.ts`:
    - Semua fungsi fetch laporan terima param opsional `subject?: string` dan `academic_year?: string`
    - Teruskan ke query param API

- [ ] 3.0 UI — Manage Guru Muatan Lokal di Detail Kelas
  - [ ] 3.1 Buat `src/components/classes/ClassTeachersPanel.tsx`:
    - Tampilkan list guru di kelas: nama, mapel, tahun ajaran, badge role (`"Wali Kelas"` / `"Muatan Lokal"`)
    - Wali kelas (homeroom) tampil di paling atas dengan badge khusus, read-only
    - Tombol `"Hapus"` di setiap baris guru muatan lokal (dengan konfirmasi dialog)
    - Tombol `"+ Assign Guru Muatan Lokal"` untuk buka `AssignTeacherModal`
    - Panel ini hanya tampil untuk role **admin**
  - [ ] 3.2 Buat `src/components/classes/AssignTeacherModal.tsx`:
    - Dropdown pilih guru: fetch `GET /users?role=teacher`
    - Input text `subject`: placeholder `"Contoh: PJOK, Bahasa Arab, Seni Budaya"`
    - Auto-fill `academic_year` dari kelas aktif, bisa diubah
    - Validasi: guru dan subject wajib diisi
    - Setelah berhasil: tutup modal, refresh `ClassTeachersPanel`
  - [ ] 3.3 Integrasikan `ClassTeachersPanel` ke halaman detail kelas — tampil sebagai tab atau section terpisah di bawah info kelas

- [ ] 4.0 UI — Fitur Naik Kelas (Promote Per-Siswa)
  - [ ] 4.1 Buat `src/components/classes/PromoteClassModal.tsx`:
    - **Step 1 — Pilih TA tujuan:** Input `academic_year` tujuan (contoh: `"2027/2028"`)
    - **Step 2 — Review per-siswa:** Tampilkan tabel siswa aktif di kelas dengan kolom:
      ```
      | Nama Siswa  | Kelas Tujuan (dropdown)            |
      |-------------|-------------------------------------|
      | Ahmad       | [Kelas 2 Madinah 1 ▾]  ← default  |
      | Budi        | [Kelas 2 Madinah 1 ▾]              |
      | Citra       | [Kelas 2 Madinah 2 ▾]  ← admin ubah|
      ```
    - Default `target_class_id` tiap siswa: kelas dengan `room_name` sama, `grade+1`, `section` sama
    - Dropdown pilihan kelas tujuan: fetch semua kelas dari `academic_year` tujuan (atau buat kelas baru jika belum ada)
    - Tampilkan peringatan jelas di bagian bawah: `"Tindakan ini tidak dapat dibatalkan. Pastikan semua kelas tujuan sudah dibuat sebelum promote."`
    - **Step 3 — Konfirmasi:** Ringkasan `"30 siswa akan dipromote ke TA 2027/2028"`, tombol `"Promote"` (warna warning) dan `"Batal"`
  - [ ] 4.2 Tambah tombol `"Naik Kelas"` di action menu halaman detail kelas — hanya tampil untuk admin
  - [ ] 4.3 Setelah promote berhasil: notifikasi sukses dengan jumlah siswa yang dipromote, refresh data kelas

- [ ] 5.0 UI — Fitur Pindah Seksi (Transfer)
  - [ ] 5.1 Buat `src/components/classes/TransferStudentModal.tsx`:
    - Tampilkan nama siswa yang akan dipindah
    - Dropdown "Kelas Tujuan": fetch semua kelas aktif, filter `room_name` yang sama (default) tapi admin bisa pilih bebas
    - Auto-fill `academic_year` dari enrollment aktif siswa
    - Tampilkan peringatan: `"Siswa akan keluar dari kelas saat ini dan masuk ke kelas tujuan. History absensi di kelas lama tetap tersimpan."`
    - Tombol `"Transfer"` dan `"Batal"`
  - [ ] 5.2 Tambah tombol `"Pindah Kelas"` di action menu per-siswa di halaman detail kelas (tabel daftar siswa) — hanya tampil untuk admin
  - [ ] 5.3 Setelah transfer berhasil: notifikasi sukses, refresh daftar siswa di kelas

- [ ] 6.0 UI — Filter Laporan by Subject & Academic Year
  - [ ] 6.1 Update komponen filter laporan (`src/components/reports/`):
    - Tambah dropdown `"Jenis Absensi"`:
      - Opsi: `"Reguler"` (default), dan semua mapel unik dari `GET /classes/:class_id/teachers`
    - Tambah dropdown `"Tahun Ajaran"`:
      - Fetch list `academic_year` unik dari history kelas ini
      - Default: tahun ajaran aktif kelas
  - [ ] 6.2 Teruskan filter `subject` dan `academic_year` ke `reportService` saat fetch
  - [ ] 6.3 Tampilkan label di header laporan: `"Laporan Reguler — Kelas 1 Aqoba — 2026/2027"` atau `"Laporan PJOK — Kelas 1 Madinah 1 — 2026/2027"`

- [ ] 7.0 Unit Test
  - [ ] 7.1 Test `enrollmentService.ts` — test promoteClass dan transferStudent (mock API)
  - [ ] 7.2 Test `classTeacherService.ts` — test assign, unassign, getClassTeachers
  - [ ] 7.3 Test `PromoteClassModal`:
    - Default target kelas terisi otomatis (room_name sama, grade+1, section sama)
    - Admin bisa ubah target kelas individual per-siswa
    - Tombol Promote memanggil `promoteClass` dengan payload yang benar
  - [ ] 7.4 Test `TransferStudentModal` — payload transfer dikirim dengan benar
  - [ ] 7.5 Test filter laporan — `subject` dan `academic_year` diteruskan ke API call

- [ ] 8.0 Verifikasi
  - [ ] 8.1 Jalankan `bun run dev` — pastikan tidak ada error di browser
  - [ ] 8.2 Test: buat kelas baru dengan form `room_name + grade + section`, tampil display name `"Kelas 1 Madinah 1"`
  - [ ] 8.3 Test: assign guru muatan lokal → muncul di `ClassTeachersPanel` dengan badge `"Muatan Lokal"`
  - [ ] 8.4 Test: promote — tabel per-siswa tampil, default target kelas benar, ubah 1 siswa ke seksi berbeda → API dipanggil dengan array items yang benar
  - [ ] 8.5 Test: transfer siswa dari Madinah 1 ke Madinah 2 → notifikasi sukses, siswa hilang dari daftar kelas lama
  - [ ] 8.6 Test: filter laporan by `PJOK` → hanya data absensi PJOK yang tampil
  - [ ] 8.7 Jalankan `bun test` atau `npx vitest` — semua test lulus
