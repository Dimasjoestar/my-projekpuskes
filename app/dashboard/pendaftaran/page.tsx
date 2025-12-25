'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { Pasien, Poli, User } from '@/types';

export default function PendaftaranPage() {
    const [pasienList, setPasienList] = useState<Pasien[]>([]);
    const [poliList, setPoliList] = useState<Poli[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isNewPatient, setIsNewPatient] = useState(false);
    const [selectedPasien, setSelectedPasien] = useState<Pasien | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [user, setUser] = useState<Omit<User, 'password'> | null>(null);
    const [successMessage, setSuccessMessage] = useState('');

    // Form states
    const [formData, setFormData] = useState({
        nik: '',
        namaLengkap: '',
        tempatLahir: '',
        tanggalLahir: '',
        jenisKelamin: 'L',
        alamat: '',
        noTelepon: '',
        noBPJS: '',
        golonganDarah: '',
    });

    const [kunjunganData, setKunjunganData] = useState({
        idPoli: '',
        jenisPembayaran: 'umum',
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('sipuskes_user');
        if (storedUser) setUser(JSON.parse(storedUser));

        fetchPasien();
        fetchPoli();
    }, []);

    const fetchPasien = async () => {
        const res = await fetch('/api/pasien');
        const data = await res.json();
        if (data.success) setPasienList(data.data);
    };

    const fetchPoli = async () => {
        const res = await fetch('/api/poli');
        const data = await res.json();
        if (data.success) setPoliList(data.data);
    };

    const handleSearch = async () => {
        if (!searchQuery) {
            fetchPasien();
            return;
        }
        const res = await fetch(`/api/pasien?search=${searchQuery}`);
        const data = await res.json();
        if (data.success) setPasienList(data.data);
    };

    const handleNewPatient = () => {
        setIsNewPatient(true);
        setSelectedPasien(null);
        setFormData({
            nik: '',
            namaLengkap: '',
            tempatLahir: '',
            tanggalLahir: '',
            jenisKelamin: 'L',
            alamat: '',
            noTelepon: '',
            noBPJS: '',
            golonganDarah: '',
        });
        setIsModalOpen(true);
    };

    const handleSelectPasien = (pasien: Pasien) => {
        setIsNewPatient(false);
        setSelectedPasien(pasien);
        setKunjunganData({
            idPoli: '',
            jenisPembayaran: pasien.noBPJS ? 'bpjs' : 'umum',
        });
        setIsModalOpen(true);
    };

    const handleSubmitNewPatient = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const res = await fetch('/api/pasien', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });

        const data = await res.json();
        setIsLoading(false);

        if (data.success) {
            setSelectedPasien(data.data);
            setIsNewPatient(false);
            setKunjunganData({
                idPoli: '',
                jenisPembayaran: data.data.noBPJS ? 'bpjs' : 'umum',
            });
            fetchPasien();
            setSuccessMessage(`Pasien ${data.data.namaLengkap} berhasil didaftarkan dengan No. RM: ${data.data.noRM}`);
        } else {
            alert(data.error);
        }
    };

    const handleDaftarKunjungan = async () => {
        if (!selectedPasien || !kunjunganData.idPoli) {
            alert('Pilih poli tujuan');
            return;
        }

        setIsLoading(true);

        const res = await fetch('/api/kunjungan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                idPasien: selectedPasien.idPasien,
                idPoli: kunjunganData.idPoli,
                idUserPendaftaran: user?.idUser,
                jenisPembayaran: kunjunganData.jenisPembayaran,
            }),
        });

        const data = await res.json();
        setIsLoading(false);

        if (data.success) {
            setSuccessMessage(data.message);
            setIsModalOpen(false);
            setSelectedPasien(null);
        } else {
            alert(data.error);
        }
    };

    const columns = [
        { key: 'noRM', header: 'No. RM' },
        { key: 'namaLengkap', header: 'Nama Lengkap' },
        { key: 'nik', header: 'NIK' },
        { key: 'jenisKelamin', header: 'L/P', render: (p: Pasien) => p.jenisKelamin },
        { key: 'noTelepon', header: 'Telepon' },
        {
            key: 'noBPJS',
            header: 'Status',
            render: (p: Pasien) => (
                <Badge variant={p.noBPJS ? 'success' : 'default'}>
                    {p.noBPJS ? 'BPJS' : 'Umum'}
                </Badge>
            ),
        },
        {
            key: 'actions',
            header: 'Aksi',
            render: (p: Pasien) => (
                <Button size="sm" onClick={() => handleSelectPasien(p)}>
                    Daftarkan Kunjungan
                </Button>
            ),
        },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Pendaftaran Pasien</h1>
                        <p className="text-slate-500">Daftarkan pasien baru atau buat kunjungan</p>
                    </div>
                    <Button onClick={handleNewPatient}>
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Pasien Baru
                    </Button>
                </div>

                {/* Success Message */}
                {successMessage && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            {successMessage}
                        </div>
                        <button onClick={() => setSuccessMessage('')} className="text-emerald-500 hover:text-emerald-700">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Search */}
                <Card>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <Input
                                placeholder="Cari berdasarkan nama, NIK, atau No. RM..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <Button onClick={handleSearch}>Cari</Button>
                    </div>
                </Card>

                {/* Patient List */}
                <Card title="Daftar Pasien">
                    <Table
                        columns={columns}
                        data={pasienList}
                        keyExtractor={(p) => p.idPasien}
                        emptyMessage="Belum ada data pasien"
                    />
                </Card>
            </div>

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isNewPatient ? 'Registrasi Pasien Baru' : 'Daftar Kunjungan'}
                size="lg"
            >
                {isNewPatient ? (
                    <form onSubmit={handleSubmitNewPatient} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="NIK"
                                value={formData.nik}
                                onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                                required
                            />
                            <Input
                                label="Nama Lengkap"
                                value={formData.namaLengkap}
                                onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                                required
                            />
                            <Input
                                label="Tempat Lahir"
                                value={formData.tempatLahir}
                                onChange={(e) => setFormData({ ...formData, tempatLahir: e.target.value })}
                                required
                            />
                            <Input
                                label="Tanggal Lahir"
                                type="date"
                                value={formData.tanggalLahir}
                                onChange={(e) => setFormData({ ...formData, tanggalLahir: e.target.value })}
                                required
                            />
                            <Select
                                label="Jenis Kelamin"
                                options={[
                                    { value: 'L', label: 'Laki-laki' },
                                    { value: 'P', label: 'Perempuan' },
                                ]}
                                value={formData.jenisKelamin}
                                onChange={(e) => setFormData({ ...formData, jenisKelamin: e.target.value })}
                            />
                            <Select
                                label="Golongan Darah"
                                options={[
                                    { value: '', label: 'Pilih...' },
                                    { value: 'A', label: 'A' },
                                    { value: 'B', label: 'B' },
                                    { value: 'AB', label: 'AB' },
                                    { value: 'O', label: 'O' },
                                ]}
                                value={formData.golonganDarah}
                                onChange={(e) => setFormData({ ...formData, golonganDarah: e.target.value })}
                            />
                        </div>
                        <Input
                            label="Alamat"
                            value={formData.alamat}
                            onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                            required
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="No. Telepon"
                                value={formData.noTelepon}
                                onChange={(e) => setFormData({ ...formData, noTelepon: e.target.value })}
                            />
                            <Input
                                label="No. BPJS (opsional)"
                                value={formData.noBPJS}
                                onChange={(e) => setFormData({ ...formData, noBPJS: e.target.value })}
                            />
                        </div>
                        <div className="flex justify-end gap-3 pt-4">
                            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit" isLoading={isLoading}>
                                Simpan Data Pasien
                            </Button>
                        </div>
                    </form>
                ) : selectedPasien ? (
                    <div className="space-y-6">
                        {/* Patient Info */}
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-slate-500">No. RM:</span>
                                    <span className="ml-2 font-medium text-slate-800">{selectedPasien.noRM}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500">NIK:</span>
                                    <span className="ml-2 font-medium text-slate-800">{selectedPasien.nik}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500">Nama:</span>
                                    <span className="ml-2 font-medium text-slate-800">{selectedPasien.namaLengkap}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500">Status:</span>
                                    <Badge variant={selectedPasien.noBPJS ? 'success' : 'default'} className="ml-2">
                                        {selectedPasien.noBPJS ? 'BPJS' : 'Umum'}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* Visit Form */}
                        <div className="space-y-4">
                            <Select
                                label="Poli Tujuan"
                                options={poliList.map(p => ({ value: p.idPoli, label: p.namaPoli }))}
                                value={kunjunganData.idPoli}
                                onChange={(e) => setKunjunganData({ ...kunjunganData, idPoli: e.target.value })}
                                placeholder="Pilih poli..."
                            />
                            <Select
                                label="Jenis Pembayaran"
                                options={[
                                    { value: 'umum', label: 'Umum (Bayar Mandiri)' },
                                    { value: 'bpjs', label: 'BPJS' },
                                ]}
                                value={kunjunganData.jenisPembayaran}
                                onChange={(e) => setKunjunganData({ ...kunjunganData, jenisPembayaran: e.target.value })}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                                Batal
                            </Button>
                            <Button onClick={handleDaftarKunjungan} isLoading={isLoading}>
                                Daftarkan Kunjungan
                            </Button>
                        </div>
                    </div>
                ) : null}
            </Modal>
        </DashboardLayout>
    );
}
