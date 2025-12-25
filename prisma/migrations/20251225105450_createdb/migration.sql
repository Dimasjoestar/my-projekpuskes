-- CreateTable
CREATE TABLE `users` (
    `idUser` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `namaLengkap` VARCHAR(191) NOT NULL,
    `role` ENUM('pendaftaran', 'dokter', 'apoteker', 'kepalaPuskesmas', 'admin') NOT NULL,
    `aktif` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_username_key`(`username`),
    PRIMARY KEY (`idUser`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pasien` (
    `idPasien` VARCHAR(191) NOT NULL,
    `noRM` VARCHAR(191) NOT NULL,
    `nik` VARCHAR(191) NOT NULL,
    `namaLengkap` VARCHAR(191) NOT NULL,
    `tempatLahir` VARCHAR(191) NOT NULL,
    `tanggalLahir` DATETIME(3) NOT NULL,
    `jenisKelamin` ENUM('L', 'P') NOT NULL,
    `alamat` TEXT NOT NULL,
    `noTelepon` VARCHAR(191) NULL,
    `noBPJS` VARCHAR(191) NULL,
    `golonganDarah` ENUM('A', 'B', 'AB', 'O') NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pasien_noRM_key`(`noRM`),
    UNIQUE INDEX `pasien_nik_key`(`nik`),
    PRIMARY KEY (`idPasien`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `poli` (
    `idPoli` VARCHAR(191) NOT NULL,
    `namaPoli` VARCHAR(191) NOT NULL,
    `deskripsi` TEXT NULL,
    `aktif` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`idPoli`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kunjungan` (
    `idKunjungan` VARCHAR(191) NOT NULL,
    `idPasien` VARCHAR(191) NOT NULL,
    `idPoli` VARCHAR(191) NOT NULL,
    `idUserPendaftaran` VARCHAR(191) NOT NULL,
    `tanggalKunjungan` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `nomorAntrean` VARCHAR(191) NOT NULL,
    `jenisPembayaran` ENUM('umum', 'bpjs') NOT NULL,
    `status` ENUM('menunggu', 'diperiksa', 'selesai', 'batal') NOT NULL DEFAULT 'menunggu',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`idKunjungan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rekam_medis` (
    `idRekamMedis` VARCHAR(191) NOT NULL,
    `idKunjungan` VARCHAR(191) NOT NULL,
    `idPasien` VARCHAR(191) NOT NULL,
    `idDokter` VARCHAR(191) NOT NULL,
    `tanggalPemeriksaan` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `keluhan` TEXT NOT NULL,
    `tekananDarah` VARCHAR(191) NULL,
    `detak` INTEGER NULL,
    `suhu` DOUBLE NULL,
    `beratBadan` DOUBLE NULL,
    `tinggiBadan` DOUBLE NULL,
    `hasilPemeriksaan` TEXT NOT NULL,
    `diagnosis` TEXT NOT NULL,
    `tindakan` TEXT NULL,
    `catatan` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rekam_medis_idKunjungan_key`(`idKunjungan`),
    PRIMARY KEY (`idRekamMedis`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `obat` (
    `idObat` VARCHAR(191) NOT NULL,
    `kodeObat` VARCHAR(191) NOT NULL,
    `namaObat` VARCHAR(191) NOT NULL,
    `satuan` VARCHAR(191) NOT NULL,
    `stok` INTEGER NOT NULL DEFAULT 0,
    `harga` INTEGER NOT NULL DEFAULT 0,
    `deskripsi` TEXT NULL,
    `aktif` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `obat_kodeObat_key`(`kodeObat`),
    PRIMARY KEY (`idObat`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `resep` (
    `idResep` VARCHAR(191) NOT NULL,
    `idRekamMedis` VARCHAR(191) NOT NULL,
    `idKunjungan` VARCHAR(191) NOT NULL,
    `idDokter` VARCHAR(191) NOT NULL,
    `tanggalResep` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` ENUM('menunggu', 'diproses', 'selesai', 'obat_tidak_lengkap') NOT NULL DEFAULT 'menunggu',
    `catatan` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`idResep`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `detail_resep` (
    `idDetailResep` VARCHAR(191) NOT NULL,
    `idResep` VARCHAR(191) NOT NULL,
    `idObat` VARCHAR(191) NOT NULL,
    `jumlah` INTEGER NOT NULL,
    `aturanPakai` VARCHAR(191) NOT NULL,
    `tersedia` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`idDetailResep`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pembayaran` (
    `idPembayaran` VARCHAR(191) NOT NULL,
    `idKunjungan` VARCHAR(191) NOT NULL,
    `totalBiaya` INTEGER NOT NULL DEFAULT 0,
    `biayaPendaftaran` INTEGER NOT NULL DEFAULT 0,
    `biayaPemeriksaan` INTEGER NOT NULL DEFAULT 0,
    `biayaObat` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('belum_bayar', 'lunas', 'klaim_bpjs') NOT NULL DEFAULT 'belum_bayar',
    `tanggalBayar` DATETIME(3) NULL,
    `idUserKasir` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pembayaran_idKunjungan_key`(`idKunjungan`),
    PRIMARY KEY (`idPembayaran`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `klaim_bpjs` (
    `idKlaim` VARCHAR(191) NOT NULL,
    `idKunjungan` VARCHAR(191) NOT NULL,
    `noBPJS` VARCHAR(191) NOT NULL,
    `tanggalKlaim` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `totalKlaim` INTEGER NOT NULL DEFAULT 0,
    `statusKlaim` ENUM('pending', 'terverifikasi', 'ditolak') NOT NULL DEFAULT 'pending',
    `catatan` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `klaim_bpjs_idKunjungan_key`(`idKunjungan`),
    PRIMARY KEY (`idKlaim`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `kunjungan` ADD CONSTRAINT `kunjungan_idPasien_fkey` FOREIGN KEY (`idPasien`) REFERENCES `pasien`(`idPasien`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kunjungan` ADD CONSTRAINT `kunjungan_idPoli_fkey` FOREIGN KEY (`idPoli`) REFERENCES `poli`(`idPoli`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kunjungan` ADD CONSTRAINT `kunjungan_idUserPendaftaran_fkey` FOREIGN KEY (`idUserPendaftaran`) REFERENCES `users`(`idUser`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rekam_medis` ADD CONSTRAINT `rekam_medis_idKunjungan_fkey` FOREIGN KEY (`idKunjungan`) REFERENCES `kunjungan`(`idKunjungan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rekam_medis` ADD CONSTRAINT `rekam_medis_idPasien_fkey` FOREIGN KEY (`idPasien`) REFERENCES `pasien`(`idPasien`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rekam_medis` ADD CONSTRAINT `rekam_medis_idDokter_fkey` FOREIGN KEY (`idDokter`) REFERENCES `users`(`idUser`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `resep` ADD CONSTRAINT `resep_idRekamMedis_fkey` FOREIGN KEY (`idRekamMedis`) REFERENCES `rekam_medis`(`idRekamMedis`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `resep` ADD CONSTRAINT `resep_idKunjungan_fkey` FOREIGN KEY (`idKunjungan`) REFERENCES `kunjungan`(`idKunjungan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `resep` ADD CONSTRAINT `resep_idDokter_fkey` FOREIGN KEY (`idDokter`) REFERENCES `users`(`idUser`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_resep` ADD CONSTRAINT `detail_resep_idResep_fkey` FOREIGN KEY (`idResep`) REFERENCES `resep`(`idResep`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_resep` ADD CONSTRAINT `detail_resep_idObat_fkey` FOREIGN KEY (`idObat`) REFERENCES `obat`(`idObat`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pembayaran` ADD CONSTRAINT `pembayaran_idKunjungan_fkey` FOREIGN KEY (`idKunjungan`) REFERENCES `kunjungan`(`idKunjungan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pembayaran` ADD CONSTRAINT `pembayaran_idUserKasir_fkey` FOREIGN KEY (`idUserKasir`) REFERENCES `users`(`idUser`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `klaim_bpjs` ADD CONSTRAINT `klaim_bpjs_idKunjungan_fkey` FOREIGN KEY (`idKunjungan`) REFERENCES `kunjungan`(`idKunjungan`) ON DELETE RESTRICT ON UPDATE CASCADE;
