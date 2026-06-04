export const errorTranslations: Record<string, string> = {
  "The data already exists in the system.": "Data yang dimasukkan sudah terdaftar di sistem.",
  "The referenced data is invalid or does not exist.": "Data referensi yang dipilih tidak valid atau tidak ditemukan.",
  "An internal server error occurred. Please try again later.": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.",
  "Validation failed": "Validasi gagal",
  "Failed to fetch classes": "Gagal mengambil data kelas",
  "Failed to fetch class": "Gagal mengambil data kelas",
  "Failed to create class": "Gagal membuat kelas baru",
  "Failed to update class": "Gagal memperbarui kelas",
  "Failed to delete class": "Gagal menghapus kelas",
  "Failed to fetch students": "Gagal mengambil data siswa",
  "Failed to add student": "Gagal menambahkan siswa",
  "Failed to fetch student data": "Gagal mengambil data siswa",
  "Failed to delete student": "Gagal menghapus siswa",
  "Failed to update student data": "Gagal memperbarui data siswa",
  "Failed to import student data": "Gagal mengimpor data siswa",
  "Failed to fetch user profile data": "Gagal mengambil data profil pengguna",
  "Failed to fetch user data": "Gagal mengambil data pengguna",
  "Failed to create new user": "Gagal membuat pengguna baru",
  "Failed to update user": "Gagal memperbarui pengguna",
  "Failed to delete user": "Gagal menghapus pengguna",
  "Failed to fetch teachers data": "Gagal mengambil data guru",
  "Failed to fetch assignments data": "Gagal mengambil data penugasan",
  "Failed to fetch student history": "Gagal mengambil histori siswa",
  "Failed to fetch active data": "Gagal mengambil data aktif",
  "Failed to fetch attendance data": "Gagal mengambil data absensi",
  "Internal server error occurred during login": "Terjadi kesalahan internal server saat login",
  "Failed to generate access token": "Gagal membuat token akses",
  "Failed to generate refresh token": "Gagal membuat token penyegaran (refresh token)",
  "Failed to generate new token": "Gagal membuat token baru",
  "Forgot password feature is disabled. Please contact the school admin to reset your password. Thank you.": "Fitur lupa password dinonaktifkan. Silakan hubungi admin sekolah untuk mereset password Anda. Terima kasih.",
  "Forgot password feature is disabled. Please contact the school admin. Thank you.": "Fitur lupa password dinonaktifkan. Silakan hubungi admin sekolah. Terima kasih.",
  "Invalid username or password": "Username atau kata sandi salah.",

  // Validation & Service Errors
  "missing required fields": "Harap lengkapi semua field yang wajib diisi.",
  "invalid role": "Peran pengguna tidak valid.",
  "room_name is required": "Nama ruangan kelas wajib diisi.",
  "grade must be between 1 and 12": "Tingkat kelas harus antara 1 sampai 12.",
  "section must be greater than 0": "Bagian (section) kelas harus lebih dari 0.",
  "teacher_id is required": "Guru (Wali Kelas) wajib dipilih.",
  "academic_year is required and must be in format YYYY/YYYY": "Tahun ajaran wajib diisi dengan format YYYY/YYYY.",
  "class_id is required": "Kelas wajib dipilih.",
  "cannot delete class with active students": "Tidak dapat menghapus kelas yang masih memiliki siswa aktif.",
  "student not found": "Siswa tidak ditemukan.",
  "class not found": "Kelas tidak ditemukan.",
  "no students to promote": "Tidak ada siswa yang dapat dipindahkan/dinaikkan kelas.",
  "student does not have an active enrollment in the specified from_class_id": "Siswa tidak terdaftar secara aktif pada kelas asal tersebut.",
  "subject cannot be empty": "Mata pelajaran tidak boleh kosong.",
  "teacher not found": "Guru tidak ditemukan.",
  "user is not a teacher": "Pengguna tersebut bukan merupakan guru.",
  "missing required fields in one or more students": "Data tidak lengkap pada satu atau lebih siswa.",
  "student just recently scanned QR": "Siswa baru saja melakukan scan QR.",
  "teacher does not have access to this student's class": "Anda tidak memiliki akses untuk kelas siswa ini.",
  "student has already attended today": "Siswa sudah melakukan absensi hari ini.",
  "invalid attendance status": "Status absensi tidak valid.",
  "attendance data not found": "Data absensi tidak ditemukan.",
};

export function translateError(msg: string): string {
  if (!msg) return "Terjadi kesalahan yang tidak diketahui.";
  
  // Exact match
  if (errorTranslations[msg]) return errorTranslations[msg];

  // Regex matches for dynamic messages
  if (msg.includes("already exists in the system. Please use a different value.")) {
    return msg
      .replace(" already exists in the system. Please use a different value.", " sudah terdaftar di sistem. Silakan gunakan data lain.")
      .replace("Class name for this academic year", "Nama Kelas pada Tahun Ajaran tersebut")
      .replace("Teacher assignment in this class", "Guru pada Kelas tersebut");
  }

  if (msg.includes("Failed to read CSV at row")) {
    return msg.replace("Failed to read CSV at row", "Gagal membaca CSV pada baris");
  }

  if (msg.includes("Validation failed at row")) {
    return msg
      .replace("Validation failed at row", "Validasi gagal pada baris")
      .replace("must be 10 characters.", "harus 10 karakter.")
      .replace("must be at least 3 characters.", "minimal 3 karakter.")
      .replace("Student name", "Nama siswa");
  }

  if (msg.includes("Invalid gender format at row")) {
    return msg
      .replace("Invalid gender format at row", "Format gender tidak valid pada baris")
      .replace("Use only 'L' or 'P'.", "Hanya gunakan 'L' atau 'P'.");
  }

  if (msg.includes("Invalid data format for the specified field type. Detail:")) {
    return msg.replace("Invalid data format for the specified field type. Detail:", "Format data tidak valid sesuai tipe yang diizinkan sistem. Detail:");
  }

  if (msg.endsWith(". Please try again later.")) {
    const baseMsg = msg.replace(". Please try again later.", "");
    if (errorTranslations[baseMsg]) {
       return errorTranslations[baseMsg] + ". Silakan coba beberapa saat lagi.";
    }
    return msg.replace(". Please try again later.", ". Silakan coba beberapa saat lagi.");
  }
  
  if (msg.startsWith("Failed to process request: ")) {
    const detail = msg.replace("Failed to process request: ", "");
    const translatedDetail = errorTranslations[detail] || detail;
    return `Gagal memproses permintaan: ${translatedDetail}`;
  }

  if (msg.startsWith("Internal Server Error: ")) {
    const detail = msg.replace("Internal Server Error: ", "");
    const translatedDetail = errorTranslations[detail] || detail;
    return `Kesalahan Internal Server: ${translatedDetail}`;
  }

  return msg;
}
