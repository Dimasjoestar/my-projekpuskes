import { NextRequest, NextResponse } from 'next/server';
import { kunjungan, pasien, poli, generateId, generateNomorAntrean, pembayaran, klaimBPJS, tarif } from '@/lib/db';
import { ApiResponse, Kunjungan, JenisPembayaran } from '@/types';

// GET /api/kunjungan - Get visits
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const idPasien = searchParams.get('idPasien');
        const idPoli = searchParams.get('idPoli');
        const status = searchParams.get('status');
        const tanggal = searchParams.get('tanggal');

        let result = [...kunjungan];

        if (idPasien) {
            result = result.filter(k => k.idPasien === idPasien);
        }

        if (idPoli) {
            result = result.filter(k => k.idPoli === idPoli);
        }

        if (status) {
            result = result.filter(k => k.status === status);
        }

        if (tanggal) {
            const targetDate = new Date(tanggal).toDateString();
            result = result.filter(k => new Date(k.tanggalKunjungan).toDateString() === targetDate);
        }

        // Enrich with patient and poli data
        const enrichedResult = result.map(k => {
            const pasienData = pasien.find(p => p.idPasien === k.idPasien);
            const poliData = poli.find(p => p.idPoli === k.idPoli);
            return {
                ...k,
                pasien: pasienData,
                poli: poliData,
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

// POST /api/kunjungan - Create visit
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { idPasien, idPoli, idUserPendaftaran, jenisPembayaran } = body;

        if (!idPasien || !idPoli || !idUserPendaftaran) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Data kunjungan tidak lengkap',
            }, { status: 400 });
        }

        // Validate patient exists
        const patientExists = pasien.find(p => p.idPasien === idPasien);
        if (!patientExists) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Pasien tidak ditemukan',
            }, { status: 404 });
        }

        // Validate poli exists
        const poliExists = poli.find(p => p.idPoli === idPoli);
        if (!poliExists) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Poli tidak ditemukan',
            }, { status: 404 });
        }

        const newKunjungan: Kunjungan = {
            idKunjungan: generateId('KNJ'),
            idPasien,
            idPoli,
            idUserPendaftaran,
            tanggalKunjungan: new Date(),
            nomorAntrean: generateNomorAntrean(idPoli),
            jenisPembayaran: (jenisPembayaran || 'umum') as JenisPembayaran,
            status: 'menunggu',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        kunjungan.push(newKunjungan);

        // If BPJS, create claim record
        if (jenisPembayaran === 'bpjs' && patientExists.noBPJS) {
            klaimBPJS.push({
                idKlaim: generateId('KLM'),
                idKunjungan: newKunjungan.idKunjungan,
                noBPJS: patientExists.noBPJS,
                tanggalKlaim: new Date(),
                totalKlaim: 0,
                statusKlaim: 'pending',
                createdAt: new Date(),
            });
        }

        // Create payment record for umum
        if (jenisPembayaran === 'umum') {
            pembayaran.push({
                idPembayaran: generateId('PAY'),
                idKunjungan: newKunjungan.idKunjungan,
                totalBiaya: tarif.pendaftaran,
                biayaPendaftaran: tarif.pendaftaran,
                biayaPemeriksaan: 0,
                biayaObat: 0,
                status: 'belum_bayar',
                createdAt: new Date(),
                updatedAt: new Date(),
            });
        }

        return NextResponse.json<ApiResponse<Kunjungan>>({
            success: true,
            data: newKunjungan,
            message: `Kunjungan berhasil didaftarkan. Nomor antrean: ${newKunjungan.nomorAntrean}`,
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// PUT /api/kunjungan - Update visit status
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { idKunjungan, status } = body;

        if (!idKunjungan) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID Kunjungan diperlukan',
            }, { status: 400 });
        }

        const kunjunganIndex = kunjungan.findIndex(k => k.idKunjungan === idKunjungan);
        if (kunjunganIndex === -1) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Kunjungan tidak ditemukan',
            }, { status: 404 });
        }

        if (status) {
            kunjungan[kunjunganIndex].status = status;
        }
        kunjungan[kunjunganIndex].updatedAt = new Date();

        return NextResponse.json<ApiResponse<Kunjungan>>({
            success: true,
            data: kunjungan[kunjunganIndex],
            message: 'Status kunjungan berhasil diperbarui',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
