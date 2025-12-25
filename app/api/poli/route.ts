import { NextRequest, NextResponse } from 'next/server';
import { poli, generateId } from '@/lib/db';
import { ApiResponse, Poli } from '@/types';

// GET /api/poli - Get all poli
export async function GET() {
    try {
        const activePoli = poli.filter(p => p.aktif);
        return NextResponse.json<ApiResponse<Poli[]>>({
            success: true,
            data: activePoli,
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// POST /api/poli - Create new poli
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { namaPoli, deskripsi } = body;

        if (!namaPoli) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Nama poli diperlukan',
            }, { status: 400 });
        }

        const newPoli: Poli = {
            idPoli: generateId('POL'),
            namaPoli,
            deskripsi: deskripsi || '',
            aktif: true,
        };

        poli.push(newPoli);

        return NextResponse.json<ApiResponse<Poli>>({
            success: true,
            data: newPoli,
            message: 'Poli berhasil ditambahkan',
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// PUT /api/poli - Update poli
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { idPoli, ...updateData } = body;

        if (!idPoli) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID Poli diperlukan',
            }, { status: 400 });
        }

        const poliIndex = poli.findIndex(p => p.idPoli === idPoli);
        if (poliIndex === -1) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Poli tidak ditemukan',
            }, { status: 404 });
        }

        poli[poliIndex] = {
            ...poli[poliIndex],
            ...updateData,
        };

        return NextResponse.json<ApiResponse<Poli>>({
            success: true,
            data: poli[poliIndex],
            message: 'Poli berhasil diperbarui',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
