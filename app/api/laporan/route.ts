import { NextRequest, NextResponse } from 'next/server';
import { kunjungan, rekamMedis, poli, obat, detailResep, resep, pasien } from '@/lib/db';
import { ApiResponse, LaporanKunjungan, LaporanPenyakit, LaporanObat } from '@/types';

// GET /api/laporan - Get reports
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const jenis = searchParams.get('jenis'); // 'kunjungan', 'penyakit', 'obat'
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
        const end = endDate ? new Date(endDate) : new Date();

        // Filter kunjungan by date range
        const filteredKunjungan = kunjungan.filter(k => {
            const tanggal = new Date(k.tanggalKunjungan);
            return tanggal >= start && tanggal <= end;
        });

        if (jenis === 'kunjungan') {
            // Laporan Kunjungan per Poli
            const laporanKunjungan: LaporanKunjungan[] = poli.map(p => {
                const poliKunjungan = filteredKunjungan.filter(k => k.idPoli === p.idPoli);
                return {
                    idPoli: p.idPoli,
                    namaPoli: p.namaPoli,
                    jumlahKunjungan: poliKunjungan.length,
                    jumlahUmum: poliKunjungan.filter(k => k.jenisPembayaran === 'umum').length,
                    jumlahBPJS: poliKunjungan.filter(k => k.jenisPembayaran === 'bpjs').length,
                };
            });

            return NextResponse.json<ApiResponse<LaporanKunjungan[]>>({
                success: true,
                data: laporanKunjungan,
            });
        }

        if (jenis === 'penyakit') {
            // Laporan 10 Penyakit Terbanyak
            const filteredRM = rekamMedis.filter(rm => {
                const tanggal = new Date(rm.tanggalPemeriksaan);
                return tanggal >= start && tanggal <= end;
            });

            const diagnosisCounts: Record<string, number> = {};
            filteredRM.forEach(rm => {
                const diagnosis = rm.diagnosis.toLowerCase().trim();
                diagnosisCounts[diagnosis] = (diagnosisCounts[diagnosis] || 0) + 1;
            });

            const total = filteredRM.length;
            const laporanPenyakit: LaporanPenyakit[] = Object.entries(diagnosisCounts)
                .map(([diagnosis, jumlah]) => ({
                    diagnosis: diagnosis.charAt(0).toUpperCase() + diagnosis.slice(1),
                    jumlah,
                    persentase: total > 0 ? Math.round((jumlah / total) * 100) : 0,
                }))
                .sort((a, b) => b.jumlah - a.jumlah)
                .slice(0, 10);

            return NextResponse.json<ApiResponse<LaporanPenyakit[]>>({
                success: true,
                data: laporanPenyakit,
            });
        }

        if (jenis === 'obat') {
            // Laporan Pemakaian Obat
            const filteredResep = resep.filter(r => {
                const tanggal = new Date(r.tanggalResep);
                return tanggal >= start && tanggal <= end && r.status === 'selesai';
            });

            const obatUsage: Record<string, number> = {};
            filteredResep.forEach(r => {
                const details = detailResep.filter(d => d.idResep === r.idResep);
                details.forEach(d => {
                    obatUsage[d.idObat] = (obatUsage[d.idObat] || 0) + d.jumlah;
                });
            });

            const laporanObat: LaporanObat[] = obat.map(o => ({
                idObat: o.idObat,
                namaObat: o.namaObat,
                jumlahDigunakan: obatUsage[o.idObat] || 0,
                stokSisa: o.stok,
            })).sort((a, b) => b.jumlahDigunakan - a.jumlahDigunakan);

            return NextResponse.json<ApiResponse<LaporanObat[]>>({
                success: true,
                data: laporanObat,
            });
        }

        // Summary dashboard
        const summary = {
            totalKunjungan: filteredKunjungan.length,
            totalPasien: pasien.length,
            totalObat: obat.length,
            kunjunganHariIni: kunjungan.filter(k =>
                new Date(k.tanggalKunjungan).toDateString() === new Date().toDateString()
            ).length,
            kunjunganUmum: filteredKunjungan.filter(k => k.jenisPembayaran === 'umum').length,
            kunjunganBPJS: filteredKunjungan.filter(k => k.jenisPembayaran === 'bpjs').length,
            obatStokRendah: obat.filter(o => o.stok < 50).length,
        };

        return NextResponse.json<ApiResponse<typeof summary>>({
            success: true,
            data: summary,
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
