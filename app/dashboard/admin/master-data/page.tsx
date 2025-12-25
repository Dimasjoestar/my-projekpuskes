'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { Poli, Obat } from '@/types';

export default function MasterDataPage() {
    const [activeTab, setActiveTab] = useState<'poli' | 'obat'>('poli');
    const [poliList, setPoliList] = useState<Poli[]>([]);
    const [obatList, setObatList] = useState<Obat[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'poli' | 'obat'>('poli');

    const [poliForm, setPoliForm] = useState({ namaPoli: '', deskripsi: '' });
    const [obatForm, setObatForm] = useState({
        kodeObat: '',
        namaObat: '',
        satuan: '',
        stok: '',
        harga: '',
        deskripsi: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        const [poliRes, obatRes] = await Promise.all([
            fetch('/api/poli').then((r) => r.json()),
            fetch('/api/obat').then((r) => r.json()),
        ]);
        if (poliRes.success) setPoliList(poliRes.data);
        if (obatRes.success) setObatList(obatRes.data);
        setIsLoading(false);
    };

    const handleAddPoli = () => {
        setModalType('poli');
        setPoliForm({ namaPoli: '', deskripsi: '' });
        setIsModalOpen(true);
    };

    const handleAddObat = () => {
        setModalType('obat');
        setObatForm({ kodeObat: '', namaObat: '', satuan: '', stok: '', harga: '', deskripsi: '' });
        setIsModalOpen(true);
    };

    const handleSubmitPoli = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await fetch('/api/poli', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(poliForm),
        });
        const data = await res.json();
        if (data.success) {
            setIsModalOpen(false);
            fetchData();
            alert(data.message);
        } else {
            alert(data.error);
        }
    };

    const handleSubmitObat = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await fetch('/api/obat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...obatForm,
                stok: parseInt(obatForm.stok),
                harga: parseInt(obatForm.harga),
            }),
        });
        const data = await res.json();
        if (data.success) {
            setIsModalOpen(false);
            fetchData();
            alert(data.message);
        } else {
            alert(data.error);
        }
    };

    const poliColumns = [
        { key: 'idPoli', header: 'ID' },
        { key: 'namaPoli', header: 'Nama Poli' },
        { key: 'deskripsi', header: 'Deskripsi' },
        {
            key: 'aktif',
            header: 'Status',
            render: (p: Poli) => <Badge variant={p.aktif ? 'success' : 'danger'}>{p.aktif ? 'Aktif' : 'Nonaktif'}</Badge>,
        },
    ];

    const obatColumns = [
        { key: 'kodeObat', header: 'Kode' },
        { key: 'namaObat', header: 'Nama Obat' },
        { key: 'satuan', header: 'Satuan' },
        { key: 'stok', header: 'Stok' },
        { key: 'harga', header: 'Harga', render: (o: Obat) => `Rp ${o.harga.toLocaleString('id-ID')}` },
        {
            key: 'aktif',
            header: 'Status',
            render: (o: Obat) => <Badge variant={o.aktif ? 'success' : 'danger'}>{o.aktif ? 'Aktif' : 'Nonaktif'}</Badge>,
        },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Master Data</h1>
                    <p className="text-slate-500">Kelola data master sistem</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b border-slate-200">
                    <button
                        className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'poli' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        onClick={() => setActiveTab('poli')}
                    >
                        Poli ({poliList.length})
                    </button>
                    <button
                        className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'obat' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        onClick={() => setActiveTab('obat')}
                    >
                        Obat ({obatList.length})
                    </button>
                </div>

                {/* Content */}
                {activeTab === 'poli' && (
                    <Card
                        title="Daftar Poli"
                        action={
                            <Button size="sm" onClick={handleAddPoli}>
                                + Tambah Poli
                            </Button>
                        }
                    >
                        <Table columns={poliColumns} data={poliList} keyExtractor={(p) => p.idPoli} isLoading={isLoading} />
                    </Card>
                )}

                {activeTab === 'obat' && (
                    <Card
                        title="Daftar Obat"
                        action={
                            <Button size="sm" onClick={handleAddObat}>
                                + Tambah Obat
                            </Button>
                        }
                    >
                        <Table columns={obatColumns} data={obatList} keyExtractor={(o) => o.idObat} isLoading={isLoading} />
                    </Card>
                )}
            </div>

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalType === 'poli' ? 'Tambah Poli' : 'Tambah Obat'}
                size="md"
            >
                {modalType === 'poli' ? (
                    <form onSubmit={handleSubmitPoli} className="space-y-4">
                        <Input
                            label="Nama Poli"
                            value={poliForm.namaPoli}
                            onChange={(e) => setPoliForm({ ...poliForm, namaPoli: e.target.value })}
                            required
                        />
                        <Input
                            label="Deskripsi"
                            value={poliForm.deskripsi}
                            onChange={(e) => setPoliForm({ ...poliForm, deskripsi: e.target.value })}
                        />
                        <div className="flex justify-end gap-3 pt-4">
                            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit">Simpan</Button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleSubmitObat} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="Kode Obat"
                                value={obatForm.kodeObat}
                                onChange={(e) => setObatForm({ ...obatForm, kodeObat: e.target.value })}
                                required
                            />
                            <Input
                                label="Nama Obat"
                                value={obatForm.namaObat}
                                onChange={(e) => setObatForm({ ...obatForm, namaObat: e.target.value })}
                                required
                            />
                            <Input
                                label="Satuan"
                                value={obatForm.satuan}
                                onChange={(e) => setObatForm({ ...obatForm, satuan: e.target.value })}
                                required
                                placeholder="tablet, kapsul, botol"
                            />
                            <Input
                                label="Stok Awal"
                                type="number"
                                value={obatForm.stok}
                                onChange={(e) => setObatForm({ ...obatForm, stok: e.target.value })}
                                required
                            />
                            <Input
                                label="Harga (Rp)"
                                type="number"
                                value={obatForm.harga}
                                onChange={(e) => setObatForm({ ...obatForm, harga: e.target.value })}
                                required
                            />
                        </div>
                        <Input
                            label="Deskripsi"
                            value={obatForm.deskripsi}
                            onChange={(e) => setObatForm({ ...obatForm, deskripsi: e.target.value })}
                        />
                        <div className="flex justify-end gap-3 pt-4">
                            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit">Simpan</Button>
                        </div>
                    </form>
                )}
            </Modal>
        </DashboardLayout>
    );
}
