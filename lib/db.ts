// Mock Database for SI-PUSKES
// In production, replace with actual database (PostgreSQL, MySQL, etc.)

import {
    User,
    Pasien,
    Poli,
    Kunjungan,
    RekamMedis,
    Obat,
    Resep,
    DetailResep,
    Pembayaran,
    KlaimBPJS,
} from '@/types';

// ==================== INITIAL DATA ====================

export const users: User[] = [
    {
        idUser: 'USR001',
        username: 'admin',
        password: 'admin123',
        namaLengkap: 'Administrator Sistem',
        role: 'admin',
        aktif: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
    },
    {
        idUser: 'USR002',
        username: 'pendaftaran1',
        password: 'petugas123',
        namaLengkap: 'Siti Aminah',
        role: 'pendaftaran',
        aktif: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
    },
    {
        idUser: 'USR003',
        username: 'dokter1',
        password: 'dokter123',
        namaLengkap: 'dr. Ahmad Pratama',
        role: 'dokter',
        aktif: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
    },
    {
        idUser: 'USR004',
        username: 'apoteker1',
        password: 'apoteker123',
        namaLengkap: 'Dewi Sartika, S.Farm',
        role: 'apoteker',
        aktif: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
    },
    {
        idUser: 'USR005',
        username: 'kepala',
        password: 'kepala123',
        namaLengkap: 'dr. Budi Santoso, M.Kes',
        role: 'kepalaPuskesmas',
        aktif: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
    },
];

export const poli: Poli[] = [
    { idPoli: 'POL001', namaPoli: 'Poli Umum', deskripsi: 'Layanan kesehatan umum', aktif: true },
    { idPoli: 'POL002', namaPoli: 'Poli Gigi', deskripsi: 'Layanan kesehatan gigi dan mulut', aktif: true },
    { idPoli: 'POL003', namaPoli: 'Poli KIA', deskripsi: 'Kesehatan Ibu dan Anak', aktif: true },
    { idPoli: 'POL004', namaPoli: 'Poli Lansia', deskripsi: 'Layanan kesehatan lanjut usia', aktif: true },
];

export const obat: Obat[] = [
    { idObat: 'OBT001', kodeObat: 'PCT500', namaObat: 'Paracetamol 500mg', satuan: 'tablet', stok: 500, harga: 500, aktif: true },
    { idObat: 'OBT002', kodeObat: 'AMX500', namaObat: 'Amoxicillin 500mg', satuan: 'kapsul', stok: 200, harga: 1500, aktif: true },
    { idObat: 'OBT003', kodeObat: 'CTZ10', namaObat: 'Cetirizine 10mg', satuan: 'tablet', stok: 150, harga: 800, aktif: true },
    { idObat: 'OBT004', kodeObat: 'OBH', namaObat: 'OBH Combi', satuan: 'botol', stok: 50, harga: 15000, aktif: true },
    { idObat: 'OBT005', kodeObat: 'VIT-C', namaObat: 'Vitamin C 500mg', satuan: 'tablet', stok: 300, harga: 300, aktif: true },
    { idObat: 'OBT006', kodeObat: 'ANTC', namaObat: 'Antasida', satuan: 'tablet', stok: 250, harga: 400, aktif: true },
    { idObat: 'OBT007', kodeObat: 'IBU400', namaObat: 'Ibuprofen 400mg', satuan: 'tablet', stok: 180, harga: 600, aktif: true },
    { idObat: 'OBT008', kodeObat: 'OMEP', namaObat: 'Omeprazole 20mg', satuan: 'kapsul', stok: 100, harga: 2000, aktif: true },
];

export const pasien: Pasien[] = [
    {
        idPasien: 'PAS001',
        noRM: 'RM-2024-0001',
        nik: '3201234567890001',
        namaLengkap: 'Budi Hartono',
        tempatLahir: 'Jakarta',
        tanggalLahir: new Date('1985-05-15'),
        jenisKelamin: 'L',
        alamat: 'Jl. Merdeka No. 123, Jakarta',
        noTelepon: '08123456789',
        noBPJS: '0001234567890',
        golonganDarah: 'O',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15'),
    },
    {
        idPasien: 'PAS002',
        noRM: 'RM-2024-0002',
        nik: '3201234567890002',
        namaLengkap: 'Siti Rahayu',
        tempatLahir: 'Bandung',
        tanggalLahir: new Date('1990-08-20'),
        jenisKelamin: 'P',
        alamat: 'Jl. Asia Afrika No. 45, Bandung',
        noTelepon: '08234567890',
        golonganDarah: 'A',
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date('2024-01-20'),
    },
    {
        idPasien: 'PAS003',
        noRM: 'RM-2024-0003',
        nik: '3201234567890003',
        namaLengkap: 'Ahmad Fauzi',
        tempatLahir: 'Surabaya',
        tanggalLahir: new Date('1978-12-10'),
        jenisKelamin: 'L',
        alamat: 'Jl. Pahlawan No. 78, Surabaya',
        noTelepon: '08345678901',
        noBPJS: '0001234567891',
        golonganDarah: 'B',
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-02-01'),
    },
];

export const kunjungan: Kunjungan[] = [
    {
        idKunjungan: 'KNJ001',
        idPasien: 'PAS001',
        idPoli: 'POL001',
        idUserPendaftaran: 'USR002',
        tanggalKunjungan: new Date(),
        nomorAntrean: 'A-001',
        jenisPembayaran: 'bpjs',
        status: 'menunggu',
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    {
        idKunjungan: 'KNJ002',
        idPasien: 'PAS002',
        idPoli: 'POL001',
        idUserPendaftaran: 'USR002',
        tanggalKunjungan: new Date(),
        nomorAntrean: 'A-002',
        jenisPembayaran: 'umum',
        status: 'menunggu',
        createdAt: new Date(),
        updatedAt: new Date(),
    },
];

export const rekamMedis: RekamMedis[] = [];
export const resep: Resep[] = [];
export const detailResep: DetailResep[] = [];
export const pembayaran: Pembayaran[] = [];
export const klaimBPJS: KlaimBPJS[] = [];

// ==================== HELPER FUNCTIONS ====================

export function generateId(prefix: string): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}${timestamp}${random}`.toUpperCase();
}

export function generateNoRM(): string {
    const year = new Date().getFullYear();
    const count = pasien.length + 1;
    return `RM-${year}-${count.toString().padStart(4, '0')}`;
}

export function generateNomorAntrean(idPoli: string): string {
    const poliData = poli.find(p => p.idPoli === idPoli);
    const prefix = poliData?.namaPoli.charAt(0) || 'X';
    const today = new Date().toDateString();
    const todayVisits = kunjungan.filter(
        k => k.idPoli === idPoli && new Date(k.tanggalKunjungan).toDateString() === today
    );
    const number = (todayVisits.length + 1).toString().padStart(3, '0');
    return `${prefix}-${number}`;
}

// ==================== TARIF ====================

export const tarif = {
    pendaftaran: 10000,
    pemeriksaanUmum: 25000,
    pemeriksaanGigi: 35000,
    pemeriksaanKIA: 20000,
    pemeriksaanLansia: 15000,
};
