import { NextRequest, NextResponse } from 'next/server';
import { rekamMedis, kunjungan, pasien, generateId } from '@/lib/db';
import { ApiResponse, RekamMedis } from '@/types';

// GET /api/rekam-medis - Get medical records
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const idPasien = searchParams.get('idPasien');
        const idKunjungan = searchParams.get('idKunjungan');

        let result = [...rekamMedis];

        if (idPasien) {
            result = result.filter(r => r.idPasien === idPasien);
        }

        if (idKunjungan) {
            result = result.filter(r => r.idKunjungan === idKunjungan);
        }

        // Sort by date descending
        result.sort((a, b) => new Date(b.tanggalPemeriksaan).getTime() - new Date(a.tanggalPemeriksaan).getTime());

        return NextResponse.json<ApiResponse<RekamMedis[]>>({
            success: true,
            data: result,
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// POST /api/rekam-medis - Create medical record
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { idKunjungan, idDokter, keluhan, tandaVital, hasilPemeriksaan, diagnosis, tindakan, catatan } = body;

        if (!idKunjungan || !idDokter || !keluhan || !tandaVital || !hasilPemeriksaan || !diagnosis) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Data rekam medis tidak lengkap',
            }, { status: 400 });
        }

        // Get kunjungan and patient
        const kunjunganData = kunjungan.find(k => k.idKunjungan === idKunjungan);
        if (!kunjunganData) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Kunjungan tidak ditemukan',
            }, { status: 404 });
        }

        const pasienData = pasien.find(p => p.idPasien === kunjunganData.idPasien);
        if (!pasienData) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Pasien tidak ditemukan',
            }, { status: 404 });
        }

        const newRekamMedis: RekamMedis = {
            idRekamMedis: generateId('RM'),
            idKunjungan,
            idPasien: kunjunganData.idPasien,
            idDokter,
            tanggalPemeriksaan: new Date(),
            keluhan,
            tandaVital,
            hasilPemeriksaan,
            diagnosis,
            tindakan,
            catatan,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        rekamMedis.push(newRekamMedis);

        // Update kunjungan status
        const kunjunganIndex = kunjungan.findIndex(k => k.idKunjungan === idKunjungan);
        if (kunjunganIndex !== -1) {
            kunjungan[kunjunganIndex].status = 'diperiksa';
            kunjungan[kunjunganIndex].updatedAt = new Date();
        }

        return NextResponse.json<ApiResponse<RekamMedis>>({
            success: true,
            data: newRekamMedis,
            message: 'Rekam medis berhasil disimpan',
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
