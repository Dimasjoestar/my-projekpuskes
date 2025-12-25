// SI-PUSKES Types - Sistem Informasi Puskesmas

// ==================== ENUMS ====================

export type UserRole = 'pendaftaran' | 'dokter' | 'apoteker' | 'kepalaPuskesmas' | 'admin';
export type StatusKunjungan = 'menunggu' | 'diperiksa' | 'selesai' | 'batal';
export type JenisPembayaran = 'umum' | 'bpjs';
export type StatusPembayaran = 'belum_bayar' | 'lunas' | 'klaim_bpjs';
export type StatusResep = 'menunggu' | 'diproses' | 'selesai' | 'obat_tidak_lengkap';

// ==================== USER ====================

export interface User {
  idUser: string;
  username: string;
  password: string;
  namaLengkap: string;
  role: UserRole;
  aktif: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== PASIEN ====================

export interface Pasien {
  idPasien: string;
  noRM: string; // Nomor Rekam Medis
  nik: string;
  namaLengkap: string;
  tempatLahir: string;
  tanggalLahir: Date;
  jenisKelamin: 'L' | 'P';
  alamat: string;
  noTelepon: string;
  noBPJS?: string; // Optional - only for BPJS patients
  golonganDarah?: 'A' | 'B' | 'AB' | 'O';
  createdAt: Date;
  updatedAt: Date;
}

// ==================== POLI ====================

export interface Poli {
  idPoli: string;
  namaPoli: string;
  deskripsi: string;
  aktif: boolean;
}

// ==================== KUNJUNGAN ====================

export interface Kunjungan {
  idKunjungan: string;
  idPasien: string;
  idPoli: string;
  idUserPendaftaran: string; // Petugas yang mendaftarkan
  tanggalKunjungan: Date;
  nomorAntrean: string;
  jenisPembayaran: JenisPembayaran;
  status: StatusKunjungan;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== REKAM MEDIS ====================

export interface TandaVital {
  tekananDarah: string; // e.g., "120/80"
  detak: number; // bpm
  suhu: number; // celcius
  beratBadan: number; // kg
  tinggiBadan: number; // cm
}

export interface RekamMedis {
  idRekamMedis: string;
  idKunjungan: string;
  idPasien: string;
  idDokter: string;
  tanggalPemeriksaan: Date;
  keluhan: string;
  tandaVital: TandaVital;
  hasilPemeriksaan: string;
  diagnosis: string;
  tindakan?: string;
  catatan?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== OBAT ====================

export interface Obat {
  idObat: string;
  kodeObat: string;
  namaObat: string;
  satuan: string; // e.g., "tablet", "kapsul", "botol"
  stok: number;
  harga: number;
  deskripsi?: string;
  aktif: boolean;
}

// ==================== RESEP ====================

export interface Resep {
  idResep: string;
  idRekamMedis: string;
  idKunjungan: string;
  idDokter: string;
  tanggalResep: Date;
  status: StatusResep;
  catatan?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DetailResep {
  idDetailResep: string;
  idResep: string;
  idObat: string;
  jumlah: number;
  aturanPakai: string; // e.g., "3x1 sehari"
  tersedia: boolean;
}

// ==================== PEMBAYARAN ====================

export interface Pembayaran {
  idPembayaran: string;
  idKunjungan: string;
  totalBiaya: number;
  biayaPendaftaran: number;
  biayaPemeriksaan: number;
  biayaObat: number;
  status: StatusPembayaran;
  tanggalBayar?: Date;
  idUserKasir?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== KLAIM BPJS ====================

export interface KlaimBPJS {
  idKlaim: string;
  idKunjungan: string;
  noBPJS: string;
  tanggalKlaim: Date;
  totalKlaim: number;
  statusKlaim: 'pending' | 'terverifikasi' | 'ditolak';
  catatan?: string;
  createdAt: Date;
}

// ==================== LAPORAN ====================

export interface LaporanKunjungan {
  idPoli: string;
  namaPoli: string;
  jumlahKunjungan: number;
  jumlahUmum: number;
  jumlahBPJS: number;
}

export interface LaporanPenyakit {
  diagnosis: string;
  jumlah: number;
  persentase: number;
}

export interface LaporanObat {
  idObat: string;
  namaObat: string;
  jumlahDigunakan: number;
  stokSisa: number;
}

// ==================== API RESPONSE ====================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ==================== SESSION ====================

export interface Session {
  user: Omit<User, 'password'>;
  token: string;
  expiresAt: Date;
}
