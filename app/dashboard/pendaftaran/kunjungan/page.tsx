'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import { Kunjungan, Pasien, Poli, StatusKunjungan } from '@/types';

interface EnrichedKunjungan extends Kunjungan {
    pasien?: Pasien;
    poli?: Poli;
}

export default function KunjunganPage() {
    const [kunjunganList, setKunjunganList] = useState<EnrichedKunjungan[]>([]);
    const [filterPoli, setFilterPoli] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [poliList, setPoliList] = useState<Poli[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchKunjungan();
        fetchPoli();
    }, []);

    const fetchKunjungan = async () => {
        setIsLoading(true);
        const today = new Date().toISOString().split('T')[0];
        let url = `/api/kunjungan?tanggal=${today}`;
        if (filterPoli) url += `&idPoli=${filterPoli}`;
        if (filterStatus) url += `&status=${filterStatus}`;

        const res = await fetch(url);
        const data = await res.json();
        if (data.success) setKunjunganList(data.data);
        setIsLoading(false);
    };

    const fetchPoli = async () => {
        const res = await fetch('/api/poli');
        const data = await res.json();
        if (data.success) setPoliList(data.data);
    };

    useEffect(() => {
        fetchKunjungan();
    }, [filterPoli, filterStatus]);

    const getStatusBadge = (status: StatusKunjungan) => {
        const config: Record<StatusKunjungan, { variant: 'default' | 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
            menunggu: { variant: 'warning', label: 'Menunggu' },
            diperiksa: { variant: 'info', label: 'Diperiksa' },
            selesai: { variant: 'success', label: 'Selesai' },
            batal: { variant: 'danger', label: 'Batal' },
        };
        return <Badge variant={config[status].variant}>{config[status].label}</Badge>;
    };

    const columns = [
        { key: 'nomorAntrean', header: 'No. Antrean' },
        { key: 'pasien', header: 'Nama Pasien', render: (k: EnrichedKunjungan) => k.pasien?.namaLengkap || '-' },
        { key: 'poli', header: 'Poli', render: (k: EnrichedKunjungan) => k.poli?.namaPoli || '-' },
        {
            key: 'jenisPembayaran',
            header: 'Pembayaran',
            render: (k: EnrichedKunjungan) => (
                <Badge variant={k.jenisPembayaran === 'bpjs' ? 'success' : 'default'}>
                    {k.jenisPembayaran.toUpperCase()}
                </Badge>
            ),
        },
        {
            key: 'tanggalKunjungan',
            header: 'Waktu',
            render: (k: EnrichedKunjungan) => new Date(k.tanggalKunjungan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        },
        { key: 'status', header: 'Status', render: (k: EnrichedKunjungan) => getStatusBadge(k.status) },
    ];

    const stats = {
        total: kunjunganList.length,
        menunggu: kunjunganList.filter(k => k.status === 'menunggu').length,
        diperiksa: kunjunganList.filter(k => k.status === 'diperiksa').length,
        selesai: kunjunganList.filter(k => k.status === 'selesai').length,
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Daftar Kunjungan Hari Ini</h1>
                    <p className="text-slate-500">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                        <p className="text-sm text-slate-500">Total Kunjungan</p>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                        <p className="text-2xl font-bold text-amber-600">{stats.menunggu}</p>
                        <p className="text-sm text-amber-600">Menunggu</p>
                    </div>
                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                        <p className="text-2xl font-bold text-blue-600">{stats.diperiksa}</p>
                        <p className="text-sm text-blue-600">Diperiksa</p>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                        <p className="text-2xl font-bold text-emerald-600">{stats.selesai}</p>
                        <p className="text-sm text-emerald-600">Selesai</p>
                    </div>
                </div>

                {/* Filters */}
                <Card>
                    <div className="flex gap-4 items-end">
                        <div className="w-48">
                            <Select
                                label="Filter Poli"
                                options={[{ value: '', label: 'Semua Poli' }, ...poliList.map(p => ({ value: p.idPoli, label: p.namaPoli }))]}
                                value={filterPoli}
                                onChange={(e) => setFilterPoli(e.target.value)}
                            />
                        </div>
                        <div className="w-48">
                            <Select
                                label="Filter Status"
                                options={[
                                    { value: '', label: 'Semua Status' },
                                    { value: 'menunggu', label: 'Menunggu' },
                                    { value: 'diperiksa', label: 'Diperiksa' },
                                    { value: 'selesai', label: 'Selesai' },
                                ]}
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                            />
                        </div>
                        <Button variant="secondary" onClick={() => { setFilterPoli(''); setFilterStatus(''); }}>
                            Reset
                        </Button>
                    </div>
                </Card>

                {/* Table */}
                <Card title="Daftar Kunjungan">
                    <Table
                        columns={columns}
                        data={kunjunganList}
                        keyExtractor={(k) => k.idKunjungan}
                        isLoading={isLoading}
                        emptyMessage="Belum ada kunjungan hari ini"
                    />
                </Card>
            </div>
        </DashboardLayout>
    );
}
