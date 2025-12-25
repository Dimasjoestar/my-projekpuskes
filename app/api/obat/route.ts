import { NextRequest, NextResponse } from 'next/server';
import { obat, generateId } from '@/lib/db';
import { ApiResponse, Obat } from '@/types';

// GET /api/obat - Get medicines
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');
        const aktif = searchParams.get('aktif');

        let result = [...obat];

        if (aktif === 'true') {
            result = result.filter(o => o.aktif);
        }

        if (search) {
            const searchLower = search.toLowerCase();
            result = result.filter(o =>
                o.namaObat.toLowerCase().includes(searchLower) ||
                o.kodeObat.toLowerCase().includes(searchLower)
            );
        }

        return NextResponse.json<ApiResponse<Obat[]>>({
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

// POST /api/obat - Add new medicine
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { kodeObat, namaObat, satuan, stok, harga, deskripsi } = body;

        if (!kodeObat || !namaObat || !satuan || stok === undefined || harga === undefined) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Data obat tidak lengkap',
            }, { status: 400 });
        }

        // Check if medicine with same code exists
        const existingObat = obat.find(o => o.kodeObat === kodeObat);
        if (existingObat) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Obat dengan kode ini sudah terdaftar',
            }, { status: 400 });
        }

        const newObat: Obat = {
            idObat: generateId('OBT'),
            kodeObat,
            namaObat,
            satuan,
            stok,
            harga,
            deskripsi,
            aktif: true,
        };

        obat.push(newObat);

        return NextResponse.json<ApiResponse<Obat>>({
            success: true,
            data: newObat,
            message: 'Obat berhasil ditambahkan',
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// PUT /api/obat - Update medicine (including stock update)
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { idObat, stokTambah, ...updateData } = body;

        if (!idObat) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID Obat diperlukan',
            }, { status: 400 });
        }

        const obatIndex = obat.findIndex(o => o.idObat === idObat);
        if (obatIndex === -1) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Obat tidak ditemukan',
            }, { status: 404 });
        }

        // If adding stock
        if (stokTambah) {
            obat[obatIndex].stok += stokTambah;
        }

        // Update other fields
        obat[obatIndex] = {
            ...obat[obatIndex],
            ...updateData,
        };

        return NextResponse.json<ApiResponse<Obat>>({
            success: true,
            data: obat[obatIndex],
            message: 'Data obat berhasil diperbarui',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
