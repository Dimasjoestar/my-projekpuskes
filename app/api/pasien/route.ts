import { NextRequest, NextResponse } from 'next/server';
import { pasien, generateId, generateNoRM } from '@/lib/db';
import { ApiResponse, Pasien } from '@/types';

// GET /api/pasien - Get all patients or search
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');
        const noRM = searchParams.get('noRM');
        const nik = searchParams.get('nik');

        let result = [...pasien];

        if (noRM) {
            result = result.filter(p => p.noRM === noRM);
        }

        if (nik) {
            result = result.filter(p => p.nik === nik);
        }

        if (search) {
            const searchLower = search.toLowerCase();
            result = result.filter(p =>
                p.namaLengkap.toLowerCase().includes(searchLower) ||
                p.noRM.toLowerCase().includes(searchLower) ||
                p.nik.includes(search)
            );
        }

        return NextResponse.json<ApiResponse<Pasien[]>>({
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

// POST /api/pasien - Create new patient
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { nik, namaLengkap, tempatLahir, tanggalLahir, jenisKelamin, alamat, noTelepon, noBPJS, golonganDarah } = body;

        // Validate required fields
        if (!nik || !namaLengkap || !tempatLahir || !tanggalLahir || !jenisKelamin || !alamat) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Data pasien tidak lengkap',
            }, { status: 400 });
        }

        // Check if patient with same NIK exists
        const existingPatient = pasien.find(p => p.nik === nik);
        if (existingPatient) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Pasien dengan NIK ini sudah terdaftar',
            }, { status: 400 });
        }

        const newPatient: Pasien = {
            idPasien: generateId('PAS'),
            noRM: generateNoRM(),
            nik,
            namaLengkap,
            tempatLahir,
            tanggalLahir: new Date(tanggalLahir),
            jenisKelamin,
            alamat,
            noTelepon: noTelepon || '',
            noBPJS,
            golonganDarah,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        pasien.push(newPatient);

        return NextResponse.json<ApiResponse<Pasien>>({
            success: true,
            data: newPatient,
            message: 'Pasien berhasil didaftarkan',
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// PUT /api/pasien - Update patient
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { idPasien, ...updateData } = body;

        if (!idPasien) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID Pasien diperlukan',
            }, { status: 400 });
        }

        const patientIndex = pasien.findIndex(p => p.idPasien === idPasien);
        if (patientIndex === -1) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Pasien tidak ditemukan',
            }, { status: 404 });
        }

        pasien[patientIndex] = {
            ...pasien[patientIndex],
            ...updateData,
            updatedAt: new Date(),
        };

        return NextResponse.json<ApiResponse<Pasien>>({
            success: true,
            data: pasien[patientIndex],
            message: 'Data pasien berhasil diperbarui',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
