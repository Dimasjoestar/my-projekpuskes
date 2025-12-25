import { NextRequest, NextResponse } from 'next/server';
import { pembayaran, kunjungan, generateId } from '@/lib/db';
import { ApiResponse, Pembayaran, StatusPembayaran } from '@/types';

// GET /api/pembayaran - Get payments
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const idKunjungan = searchParams.get('idKunjungan');
        const status = searchParams.get('status');

        let result = [...pembayaran];

        if (idKunjungan) {
            result = result.filter(p => p.idKunjungan === idKunjungan);
        }

        if (status) {
            result = result.filter(p => p.status === status);
        }

        return NextResponse.json<ApiResponse<Pembayaran[]>>({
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

// POST /api/pembayaran - Create payment
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { idKunjungan, biayaPendaftaran, biayaPemeriksaan, biayaObat } = body;

        if (!idKunjungan) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID Kunjungan diperlukan',
            }, { status: 400 });
        }

        const totalBiaya = (biayaPendaftaran || 0) + (biayaPemeriksaan || 0) + (biayaObat || 0);

        const newPembayaran: Pembayaran = {
            idPembayaran: generateId('PAY'),
            idKunjungan,
            totalBiaya,
            biayaPendaftaran: biayaPendaftaran || 0,
            biayaPemeriksaan: biayaPemeriksaan || 0,
            biayaObat: biayaObat || 0,
            status: 'belum_bayar',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        pembayaran.push(newPembayaran);

        return NextResponse.json<ApiResponse<Pembayaran>>({
            success: true,
            data: newPembayaran,
            message: 'Pembayaran berhasil dibuat',
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// PUT /api/pembayaran - Update payment status
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { idPembayaran, status, idUserKasir, biayaObat } = body;

        if (!idPembayaran) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID Pembayaran diperlukan',
            }, { status: 400 });
        }

        const pembayaranIndex = pembayaran.findIndex(p => p.idPembayaran === idPembayaran);
        if (pembayaranIndex === -1) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Pembayaran tidak ditemukan',
            }, { status: 404 });
        }

        if (status) {
            pembayaran[pembayaranIndex].status = status as StatusPembayaran;
            if (status === 'lunas') {
                pembayaran[pembayaranIndex].tanggalBayar = new Date();
            }
        }

        if (idUserKasir) {
            pembayaran[pembayaranIndex].idUserKasir = idUserKasir;
        }

        if (biayaObat !== undefined) {
            pembayaran[pembayaranIndex].biayaObat = biayaObat;
            pembayaran[pembayaranIndex].totalBiaya =
                pembayaran[pembayaranIndex].biayaPendaftaran +
                pembayaran[pembayaranIndex].biayaPemeriksaan +
                biayaObat;
        }

        pembayaran[pembayaranIndex].updatedAt = new Date();

        // Update kunjungan if paid
        if (status === 'lunas') {
            const kunjunganIndex = kunjungan.findIndex(k => k.idKunjungan === pembayaran[pembayaranIndex].idKunjungan);
            if (kunjunganIndex !== -1) {
                kunjungan[kunjunganIndex].updatedAt = new Date();
            }
        }

        return NextResponse.json<ApiResponse<Pembayaran>>({
            success: true,
            data: pembayaran[pembayaranIndex],
            message: 'Pembayaran berhasil diperbarui',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
