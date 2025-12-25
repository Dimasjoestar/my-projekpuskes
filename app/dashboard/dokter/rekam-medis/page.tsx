'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { RekamMedis, Pasien } from '@/types';

interface EnrichedRekamMedis extends RekamMedis {
    pasien?: Pasien;
}

export default function RekamMedisPage() {
    const [rekamMedisList, setRekamMedisList] = useState<EnrichedRekamMedis[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [selectedRM, setSelectedRM] = useState<EnrichedRekamMedis | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pasienList, setPasienList] = useState<Pasien[]>([]);

    useEffect(() => {
        fetchPasien();
    }, []);

    const fetchPasien = async () => {
        const res = await fetch('/api/pasien');
        const data = await res.json();
        if (data.success) setPasienList(data.data);
    };

    const fetchRekamMedis = async (idPasien: string) => {
        setIsLoading(true);
        const res = await fetch(`/api/rekam-medis?idPasien=${idPasien}`);
        const data = await res.json();
        if (data.success) {
            const pasien = pasienList.find(p => p.idPasien === idPasien);
            setRekamMedisList(data.data.map((rm: RekamMedis) => ({ ...rm, pasien })));
        }
        setIsLoading(false);
    };

    const handleSearch = () => {
        const pasien = pasienList.find(
            p => p.noRM.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.namaLengkap.toLowerCase().includes(searchQuery.toLowerCase())
        );
        if (pasien) {
            fetchRekamMedis(pasien.idPasien);
        } else {
            setRekamMedisList([]);
        }
    };

    const handleViewDetail = (rm: EnrichedRekamMedis) => {
        setSelectedRM(rm);
        setIsModalOpen(true);
    };

    const columns = [
        {
            key: 'tanggalPemeriksaan',
            header: 'Tanggal',
            render: (rm: EnrichedRekamMedis) => new Date(rm.tanggalPemeriksaan).toLocaleDateString('id-ID'),
        },
        { key: 'keluhan', header: 'Keluhan' },
        { key: 'diagnosis', header: 'Diagnosis' },
        {
            key: 'actions',
            header: 'Aksi',
            render: (rm: EnrichedRekamMedis) => (
                <Button size="sm" variant="secondary" onClick={() => handleViewDetail(rm)}>
                    Detail
                </Button>
            ),
        },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Rekam Medis</h1>
                    <p className="text-slate-500">Cari dan lihat riwayat rekam medis pasien</p>
                </div>

                {/* Search */}
                <Card>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <Input
                                placeholder="Cari berdasarkan No. RM atau nama pasien..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <Button onClick={handleSearch}>Cari</Button>
                    </div>
                </Card>

                {/* Patient Info */}
                {rekamMedisList.length > 0 && rekamMedisList[0].pasien && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
                                {rekamMedisList[0].pasien.namaLengkap.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-800">{rekamMedisList[0].pasien.namaLengkap}</h3>
                                <p className="text-sm text-slate-600">
                                    No. RM: {rekamMedisList[0].pasien.noRM} • {rekamMedisList[0].pasien.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Table */}
                <Card title={`Riwayat Rekam Medis (${rekamMedisList.length})`}>
                    <Table
                        columns={columns}
                        data={rekamMedisList}
                        keyExtractor={(rm) => rm.idRekamMedis}
                        isLoading={isLoading}
                        emptyMessage="Cari pasien untuk melihat rekam medis"
                    />
                </Card>
            </div>

            {/* Detail Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Detail Rekam Medis"
                size="lg"
            >
                {selectedRM && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500">Tanggal Pemeriksaan</p>
                                <p className="font-medium text-slate-800">
                                    {new Date(selectedRM.tanggalPemeriksaan).toLocaleString('id-ID')}
                                </p>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500">ID Rekam Medis</p>
                                <p className="font-medium text-slate-800">{selectedRM.idRekamMedis}</p>
                            </div>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50">
                            <p className="text-xs text-slate-500 mb-1">Tanda Vital</p>
                            <div className="grid grid-cols-5 gap-2 text-sm">
                                <div>
                                    <p className="text-slate-500">TD</p>
                                    <p className="font-medium">{selectedRM.tandaVital.tekananDarah || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500">Detak</p>
                                    <p className="font-medium">{selectedRM.tandaVital.detak || '-'} bpm</p>
                                </div>
                                <div>
                                    <p className="text-slate-500">Suhu</p>
                                    <p className="font-medium">{selectedRM.tandaVital.suhu || '-'} °C</p>
                                </div>
                                <div>
                                    <p className="text-slate-500">BB</p>
                                    <p className="font-medium">{selectedRM.tandaVital.beratBadan || '-'} kg</p>
                                </div>
                                <div>
                                    <p className="text-slate-500">TB</p>
                                    <p className="font-medium">{selectedRM.tandaVital.tinggiBadan || '-'} cm</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50">
                            <p className="text-xs text-slate-500 mb-1">Keluhan</p>
                            <p className="text-slate-800">{selectedRM.keluhan}</p>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50">
                            <p className="text-xs text-slate-500 mb-1">Hasil Pemeriksaan</p>
                            <p className="text-slate-800">{selectedRM.hasilPemeriksaan}</p>
                        </div>

                        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                            <p className="text-xs text-blue-600 mb-1">Diagnosis</p>
                            <p className="font-medium text-blue-800">{selectedRM.diagnosis}</p>
                        </div>

                        {selectedRM.tindakan && (
                            <div className="p-3 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500 mb-1">Tindakan</p>
                                <p className="text-slate-800">{selectedRM.tindakan}</p>
                            </div>
                        )}

                        {selectedRM.catatan && (
                            <div className="p-3 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500 mb-1">Catatan</p>
                                <p className="text-slate-800">{selectedRM.catatan}</p>
                            </div>
                        )}

                        <div className="flex justify-end pt-4">
                            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                                Tutup
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </DashboardLayout>
    );
}
