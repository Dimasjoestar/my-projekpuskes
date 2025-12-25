'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Select from '@/components/ui/Select';
import { LaporanKunjungan, LaporanPenyakit, LaporanObat } from '@/types';

export default function LaporanPage() {
    const [activeTab, setActiveTab] = useState<'kunjungan' | 'penyakit' | 'obat'>('kunjungan');
    const [laporanKunjungan, setLaporanKunjungan] = useState<LaporanKunjungan[]>([]);
    const [laporanPenyakit, setLaporanPenyakit] = useState<LaporanPenyakit[]>([]);
    const [laporanObat, setLaporanObat] = useState<LaporanObat[]>([]);
    const [period, setPeriod] = useState('month');

    useEffect(() => {
        const fetchData = async () => {
            const end = new Date();
            const start = new Date();
            if (period === 'week') start.setDate(start.getDate() - 7);
            else if (period === 'month') start.setMonth(start.getMonth() - 1);
            else if (period === 'year') start.setFullYear(start.getFullYear() - 1);

            const params = `startDate=${start.toISOString()}&endDate=${end.toISOString()}`;

            const [kunjungan, penyakit, obat] = await Promise.all([
                fetch(`/api/laporan?jenis=kunjungan&${params}`).then(r => r.json()),
                fetch(`/api/laporan?jenis=penyakit&${params}`).then(r => r.json()),
                fetch(`/api/laporan?jenis=obat&${params}`).then(r => r.json()),
            ]);

            if (kunjungan.success) setLaporanKunjungan(kunjungan.data);
            if (penyakit.success) setLaporanPenyakit(penyakit.data);
            if (obat.success) setLaporanObat(obat.data);
        };

        fetchData();
    }, [period]);

    const totalKunjungan = laporanKunjungan.reduce((sum, l) => sum + l.jumlahKunjungan, 0);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Laporan</h1>
                        <p className="text-slate-500">Laporan statistik puskesmas</p>
                    </div>
                    <div className="w-48">
                        <Select
                            options={[
                                { value: 'week', label: '7 Hari Terakhir' },
                                { value: 'month', label: '30 Hari Terakhir' },
                                { value: 'year', label: '1 Tahun Terakhir' },
                            ]}
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                        />
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b border-slate-200">
                    {[
                        { key: 'kunjungan', label: 'Kunjungan per Poli' },
                        { key: 'penyakit', label: '10 Penyakit Terbanyak' },
                        { key: 'obat', label: 'Pemakaian Obat' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === tab.key
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                            onClick={() => setActiveTab(tab.key as typeof activeTab)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                {activeTab === 'kunjungan' && (
                    <div className="space-y-4">
                        <Card>
                            <div className="text-center py-4">
                                <p className="text-4xl font-bold text-blue-600">{totalKunjungan}</p>
                                <p className="text-slate-500">Total Kunjungan</p>
                            </div>
                        </Card>

                        <div className="grid grid-cols-2 gap-4">
                            {laporanKunjungan.map((l) => (
                                <Card key={l.idPoli}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-semibold text-slate-800">{l.namaPoli}</h3>
                                            <p className="text-2xl font-bold text-slate-700 mt-2">{l.jumlahKunjungan}</p>
                                        </div>
                                        <div className="text-right text-sm">
                                            <p className="text-slate-500">Umum: <span className="font-medium text-slate-700">{l.jumlahUmum}</span></p>
                                            <p className="text-slate-500">BPJS: <span className="font-medium text-emerald-600">{l.jumlahBPJS}</span></p>
                                        </div>
                                    </div>
                                    <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 rounded-full"
                                            style={{ width: `${totalKunjungan > 0 ? (l.jumlahKunjungan / totalKunjungan) * 100 : 0}%` }}
                                        />
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'penyakit' && (
                    <Card title="10 Penyakit Terbanyak">
                        {laporanPenyakit.length === 0 ? (
                            <p className="text-center text-slate-500 py-8">Tidak ada data penyakit</p>
                        ) : (
                            <div className="space-y-4">
                                {laporanPenyakit.map((l, index) => (
                                    <div key={l.diagnosis} className="flex items-center gap-4">
                                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                                            {index + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between mb-1">
                                                <span className="font-medium text-slate-800">{l.diagnosis}</span>
                                                <span className="text-slate-600">{l.jumlah} kasus ({l.persentase}%)</span>
                                            </div>
                                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                                                    style={{ width: `${l.persentase}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                )}

                {activeTab === 'obat' && (
                    <Card title="Pemakaian Obat">
                        {laporanObat.length === 0 ? (
                            <p className="text-center text-slate-500 py-8">Tidak ada data pemakaian obat</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Nama Obat</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Digunakan</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Stok Sisa</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {laporanObat.map((l) => (
                                            <tr key={l.idObat}>
                                                <td className="px-4 py-3 text-sm font-medium text-slate-800">{l.namaObat}</td>
                                                <td className="px-4 py-3 text-sm text-right text-slate-600">{l.jumlahDigunakan}</td>
                                                <td className="px-4 py-3 text-sm text-right text-slate-600">{l.stokSisa}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${l.stokSisa < 50 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                                                        }`}>
                                                        {l.stokSisa < 50 ? 'Stok Rendah' : 'OK'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                )}
            </div>
        </DashboardLayout>
    );
}
