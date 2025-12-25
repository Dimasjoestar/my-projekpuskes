'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { Resep, Obat, StatusResep } from '@/types';

interface EnrichedResep extends Resep {
    details: Array<{ idObat: string; jumlah: number; aturanPakai: string; tersedia: boolean; obat?: Obat }>;
}

export default function ApotekerPage() {
    const [resepList, setResepList] = useState<EnrichedResep[]>([]);
    const [selectedResep, setSelectedResep] = useState<EnrichedResep | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchResep();
    }, []);

    const fetchResep = async () => {
        setIsLoading(true);
        const res = await fetch('/api/resep?status=menunggu');
        const data = await res.json();
        if (data.success) setResepList(data.data);
        setIsLoading(false);
    };

    const handleSelectResep = (resep: EnrichedResep) => {
        setSelectedResep(resep);
        setIsModalOpen(true);
    };

    const handleProcessResep = async (status: StatusResep) => {
        if (!selectedResep) return;

        setIsLoading(true);
        const res = await fetch('/api/resep', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                idResep: selectedResep.idResep,
                status,
            }),
        });

        const data = await res.json();
        setIsLoading(false);

        if (data.success) {
            setIsModalOpen(false);
            fetchResep();
            alert(data.message);
        } else {
            alert(data.error);
        }
    };

    const getStatusBadge = (status: StatusResep) => {
        const config: Record<StatusResep, { variant: 'default' | 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
            menunggu: { variant: 'warning', label: 'Menunggu' },
            diproses: { variant: 'info', label: 'Diproses' },
            selesai: { variant: 'success', label: 'Selesai' },
            obat_tidak_lengkap: { variant: 'danger', label: 'Obat Tidak Lengkap' },
        };
        return <Badge variant={config[status].variant}>{config[status].label}</Badge>;
    };

    const columns = [
        { key: 'idResep', header: 'ID Resep' },
        {
            key: 'tanggalResep',
            header: 'Tanggal',
            render: (r: EnrichedResep) => new Date(r.tanggalResep).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        },
        {
            key: 'jumlahObat',
            header: 'Jumlah Obat',
            render: (r: EnrichedResep) => `${r.details.length} item`,
        },
        { key: 'status', header: 'Status', render: (r: EnrichedResep) => getStatusBadge(r.status) },
        {
            key: 'actions',
            header: 'Aksi',
            render: (r: EnrichedResep) => (
                <Button size="sm" onClick={() => handleSelectResep(r)}>
                    Proses
                </Button>
            ),
        },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Antrean Resep</h1>
                    <p className="text-slate-500">Resep menunggu diproses</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                        <p className="text-2xl font-bold text-amber-600">{resepList.length}</p>
                        <p className="text-sm text-amber-600">Menunggu Diproses</p>
                    </div>
                </div>

                {/* Table */}
                <Card title="Daftar Resep">
                    <Table
                        columns={columns}
                        data={resepList}
                        keyExtractor={(r) => r.idResep}
                        isLoading={isLoading}
                        emptyMessage="Tidak ada resep menunggu"
                    />
                </Card>
            </div>

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Detail Resep"
                size="lg"
            >
                {selectedResep && (
                    <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                            <p className="text-sm text-slate-600">
                                <strong>ID Resep:</strong> {selectedResep.idResep}
                            </p>
                            <p className="text-sm text-slate-600">
                                <strong>Tanggal:</strong> {new Date(selectedResep.tanggalResep).toLocaleString('id-ID')}
                            </p>
                        </div>

                        <h4 className="font-medium text-slate-800">Daftar Obat</h4>
                        <div className="space-y-2">
                            {selectedResep.details.map((detail, index) => (
                                <div
                                    key={index}
                                    className={`p-3 rounded-xl border ${detail.tersedia ? 'bg-white border-slate-200' : 'bg-red-50 border-red-200'}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-slate-800">{detail.obat?.namaObat || 'Unknown'}</p>
                                            <p className="text-sm text-slate-500">
                                                {detail.jumlah} {detail.obat?.satuan} • {detail.aturanPakai}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <Badge variant={detail.tersedia ? 'success' : 'danger'}>
                                                {detail.tersedia ? 'Tersedia' : 'Stok Habis'}
                                            </Badge>
                                            <p className="text-xs text-slate-500 mt-1">
                                                Stok: {detail.obat?.stok || 0}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {selectedResep.catatan && (
                            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                                <p className="text-sm text-blue-700">
                                    <strong>Catatan:</strong> {selectedResep.catatan}
                                </p>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                                Tutup
                            </Button>
                            <Button
                                variant="danger"
                                onClick={() => handleProcessResep('obat_tidak_lengkap')}
                                isLoading={isLoading}
                            >
                                Obat Tidak Lengkap
                            </Button>
                            <Button
                                variant="success"
                                onClick={() => handleProcessResep('selesai')}
                                isLoading={isLoading}
                            >
                                Serahkan Obat
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </DashboardLayout>
    );
}
