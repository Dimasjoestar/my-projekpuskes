import { NextRequest, NextResponse } from 'next/server';
import { resep, detailResep, obat, kunjungan, generateId } from '@/lib/db';
import { ApiResponse, Resep, DetailResep } from '@/types';

// GET /api/resep - Get prescriptions
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const idKunjungan = searchParams.get('idKunjungan');
        const status = searchParams.get('status');

        let result = [...resep];

        if (idKunjungan) {
            result = result.filter(r => r.idKunjungan === idKunjungan);
        }

        if (status) {
            result = result.filter(r => r.status === status);
        }

        // Enrich with detail resep and obat data
        const enrichedResult = result.map(r => {
            const details = detailResep.filter(d => d.idResep === r.idResep).map(d => {
                const obatData = obat.find(o => o.idObat === d.idObat);
                return {
                    ...d,
                    obat: obatData,
                };
            });
            const kunjunganData = kunjungan.find(k => k.idKunjungan === r.idKunjungan);
            return {
                ...r,
                details,
                kunjungan: kunjunganData,
            };
        });

        return NextResponse.json<ApiResponse<typeof enrichedResult>>({
            success: true,
            data: enrichedResult,
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// POST /api/resep - Create prescription
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { idRekamMedis, idKunjungan, idDokter, items, catatan } = body;

        if (!idRekamMedis || !idKunjungan || !idDokter || !items || items.length === 0) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Data resep tidak lengkap',
            }, { status: 400 });
        }

        const newResep: Resep = {
            idResep: generateId('RSP'),
            idRekamMedis,
            idKunjungan,
            idDokter,
            tanggalResep: new Date(),
            status: 'menunggu',
            catatan,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        resep.push(newResep);

        // Create detail resep
        for (const item of items) {
            const obatData = obat.find(o => o.idObat === item.idObat);
            const newDetail: DetailResep = {
                idDetailResep: generateId('DRS'),
                idResep: newResep.idResep,
                idObat: item.idObat,
                jumlah: item.jumlah,
                aturanPakai: item.aturanPakai,
                tersedia: obatData ? obatData.stok >= item.jumlah : false,
            };
            detailResep.push(newDetail);
        }

        return NextResponse.json<ApiResponse<Resep>>({
            success: true,
            data: newResep,
            message: 'Resep berhasil dibuat',
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// PUT /api/resep - Process prescription (Apoteker)
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { idResep, status } = body;

        if (!idResep) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID Resep diperlukan',
            }, { status: 400 });
        }

        const resepIndex = resep.findIndex(r => r.idResep === idResep);
        if (resepIndex === -1) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Resep tidak ditemukan',
            }, { status: 404 });
        }

        // If completing prescription, reduce stock
        if (status === 'selesai') {
            const details = detailResep.filter(d => d.idResep === idResep);
            let allAvailable = true;

            for (const detail of details) {
                const obatIndex = obat.findIndex(o => o.idObat === detail.idObat);
                if (obatIndex !== -1) {
                    if (obat[obatIndex].stok >= detail.jumlah) {
                        obat[obatIndex].stok -= detail.jumlah;
                    } else {
                        allAvailable = false;
                    }
                }
            }

            if (!allAvailable) {
                resep[resepIndex].status = 'obat_tidak_lengkap';
            } else {
                resep[resepIndex].status = 'selesai';
            }
        } else {
            resep[resepIndex].status = status;
        }

        resep[resepIndex].updatedAt = new Date();

        // If prescription complete, update kunjungan status
        if (resep[resepIndex].status === 'selesai' || resep[resepIndex].status === 'obat_tidak_lengkap') {
            const kunjunganIndex = kunjungan.findIndex(k => k.idKunjungan === resep[resepIndex].idKunjungan);
            if (kunjunganIndex !== -1) {
                kunjungan[kunjunganIndex].status = 'selesai';
                kunjungan[kunjunganIndex].updatedAt = new Date();
            }
        }

        return NextResponse.json<ApiResponse<Resep>>({
            success: true,
            data: resep[resepIndex],
            message: 'Resep berhasil diproses',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
