import { describe, it, expect } from 'vitest';
import { translateError } from '../errorTranslation';

describe('errorTranslation', () => {
  it('translates exact matches', () => {
    expect(translateError('Failed to fetch class')).toBe('Gagal mengambil data kelas');
    expect(translateError('Failed to update student data')).toBe('Gagal memperbarui data siswa');
    expect(translateError('missing required fields')).toBe('Harap lengkapi semua field yang wajib diisi.');
    expect(translateError('invalid role')).toBe('Peran pengguna tidak valid.');
    expect(translateError('grade must be between 1 and 12')).toBe('Tingkat kelas harus antara 1 sampai 12.');
  });

  it('translates dynamic unique violation messages', () => {
    const input = "NISN '1234567890' already exists in the system. Please use a different value.";
    const expected = "NISN '1234567890' sudah terdaftar di sistem. Silakan gunakan data lain.";
    expect(translateError(input)).toBe(expected);

    const input2 = "Class name for this academic year '10A' already exists in the system. Please use a different value.";
    const expected2 = "Nama Kelas pada Tahun Ajaran tersebut '10A' sudah terdaftar di sistem. Silakan gunakan data lain.";
    expect(translateError(input2)).toBe(expected2);
  });

  it('translates CSV import error messages', () => {
    const input = "Failed to read CSV at row 2: invalid syntax";
    expect(translateError(input)).toBe("Gagal membaca CSV pada baris 2: invalid syntax");

    const input2 = "Validation failed at row 3: NISN must be 10 characters.";
    expect(translateError(input2)).toBe("Validasi gagal pada baris 3: NISN harus 10 karakter.");

    const input3 = "Validation failed at row 4: Student name (NISN 123) must be at least 3 characters.";
    expect(translateError(input3)).toBe("Validasi gagal pada baris 4: Nama siswa (NISN 123) minimal 3 karakter.");

    const input4 = "Invalid gender format at row 5 (NISN 123). Use only 'L' or 'P'.";
    expect(translateError(input4)).toBe("Format gender tidak valid pada baris 5 (NISN 123). Hanya gunakan 'L' atau 'P'.");
  });

  it('translates dynamic internal server errors', () => {
    const input = "Failed to process data. Please try again later.";
    expect(translateError(input)).toBe("Failed to process data. Silakan coba beberapa saat lagi.");

    const input2 = "Failed to fetch classes. Please try again later.";
    expect(translateError(input2)).toBe("Gagal mengambil data kelas. Silakan coba beberapa saat lagi.");
  });

  it('returns original string if no translation found', () => {
    expect(translateError('Some unknown error')).toBe('Some unknown error');
  });
});
