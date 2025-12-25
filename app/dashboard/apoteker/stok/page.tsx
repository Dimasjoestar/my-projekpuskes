'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { Obat } from '@/types';

export default function StokObatPage() {
    const [obatList, setObatList] = useState<Obat[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedObat, setSelectedObat] = useState<Obat | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [stokTambah, setStokTambah] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchObat();
    }, []);

    const fetchObat = async () => {
        setIsLoading(true);
        const url = searchQuery ? `/api/obat?search=${searchQuery}` : '/api/obat';
        const res = await fetch(url);
        const data = await res.json();
        if (data.success) setObatList(data.data);
        setIsLoading(false);
    };

    const handleAddStock = async () => {
        if (!selectedObat || !stokTambah) return;

        const res = await fetch('/api/obat', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                idObat: selectedObat.idObat,
                stokTambah: parseInt(stokTambah),
            }),
        });

        const data = await res.json();
        if (data.success) {
            setIsModalOpen(false);
            setStokTambah('');
            fetchObat();
            alert('Stok berhasil ditambahkan');
        }
    };

    const columns = [
        { key: 'kodeObat', header: 'Kode' },
        { key: 'namaObat', header: 'Nama Obat' },
        { key: 'satuan', header: 'Satuan' },
        {
            key: 'stok',
            header: 'Stok',
            render: (o: Obat) => (
                <span className={o.stok < 50 ? 'text-red-600 font-medium' : ''}>
                    {o.stok}
                </span>
            ),
        },
        {
            key: 'harga',
            header: 'Harga',
            render: (o: Obat) => `Rp ${o.harga.toLocaleString('id-ID')}`,
        },
        {
            key: 'status',
            header: 'Status',
            render: (o: Obat) => (
                <Badge variant={o.stok < 50 ? 'danger' : o.stok < 100 ? 'warning' : 'success'}>
                    {o.stok < 50 ? 'Stok Rendah' : o.stok < 100 ? 'Terbatas' : 'Tersedia'}
                </Badge>
            ),
        },
        {
            key: 'actions',
            header: 'Aksi',
            render: (o: Obat) => (
                <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                        setSelectedObat(o);
                        setIsModalOpen(true);
                    }}
                >
                    + Stok
                </Button>
            ),
        },
    ];

    const lowStockCount = obatList.filter(o => o.stok < 50).length;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Manajemen Stok Obat</h1>
                    <p className="text-slate-500">Kelola stok obat puskesmas</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <p className="text-2xl font-bold text-slate-800">{obatList.length}</p>
                        <p className="text-sm text-slate-500">Total Jenis Obat</p>
                    </div>
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                        <p className="text-2xl font-bold text-red-600">{lowStockCount}</p>
                        <p className="text-sm text-red-600">Stok Rendah (&lt;50)</p>
                    </div>
                </div>

                {/* Search */}
                <Card>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <Input
                                placeholder="Cari berdasarkan nama atau kode obat..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && fetchObat()}
                            />
                        </div>
                        <Button onClick={fetchObat}>Cari</Button>
                    </div>
                </Card>

                {/* Table */}
                <Card title="Daftar Obat">
                    <Table
                        columns={columns}
                        data={obatList}
                        keyExtractor={(o) => o.idObat}
                        isLoading={isLoading}
                        emptyMessage="Tidak ada data obat"
                    />
                </Card>
            </div>

            {/* Add Stock Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Tambah Stok"
                size="sm"
            >
                {selectedObat && (
                    <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                            <p className="font-medium text-slate-800">{selectedObat.namaObat}</p>
                            <p className="text-sm text-slate-500">Stok saat ini: {selectedObat.stok} {selectedObat.satuan}</p>
                        </div>

                        <Input
                            label="Jumlah Tambah"
                            type="number"
                            value={stokTambah}
                            onChange={(e) => setStokTambah(e.target.value)}
                            placeholder="Masukkan jumlah..."
                        />

                        <div className="flex justify-end gap-3 pt-4">
                            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                                Batal
                            </Button>
                            <Button onClick={handleAddStock}>
                                Tambah Stok
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </DashboardLayout>
    );
}
