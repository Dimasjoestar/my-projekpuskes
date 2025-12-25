'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { Kunjungan, Pasien, Poli, RekamMedis, Obat, User } from '@/types';

interface EnrichedKunjungan extends Kunjungan {
    pasien?: Pasien;
    poli?: Poli;
}

export default function DokterPage() {
    const [antrean, setAntrean] = useState<EnrichedKunjungan[]>([]);
    const [selectedKunjungan, setSelectedKunjungan] = useState<EnrichedKunjungan | null>(null);
    const [rekamMedisList, setRekamMedisList] = useState<RekamMedis[]>([]);
    const [obatList, setObatList] = useState<Obat[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [user, setUser] = useState<Omit<User, 'password'> | null>(null);
    const [activeTab, setActiveTab] = useState<'pemeriksaan' | 'riwayat'>('pemeriksaan');

    const [formData, setFormData] = useState({
        keluhan: '',
        tekananDarah: '',
        detak: '',
        suhu: '',
        beratBadan: '',
        tinggiBadan: '',
        hasilPemeriksaan: '',
        diagnosis: '',
        tindakan: '',
        catatan: '',
    });

    const [resepItems, setResepItems] = useState<{ idObat: string; jumlah: number; aturanPakai: string }[]>([]);

    useEffect(() => {
        const storedUser = localStorage.getItem('sipuskes_user');
        if (storedUser) setUser(JSON.parse(storedUser));

        fetchAntrean();
        fetchObat();
    }, []);

    const fetchAntrean = async () => {
        const today = new Date().toISOString().split('T')[0];
        const res = await fetch(`/api/kunjungan?tanggal=${today}&status=menunggu`);
        const data = await res.json();
        if (data.success) setAntrean(data.data);
    };

    const fetchObat = async () => {
        const res = await fetch('/api/obat?aktif=true');
        const data = await res.json();
        if (data.success) setObatList(data.data);
    };

    const fetchRiwayat = async (idPasien: string) => {
        const res = await fetch(`/api/rekam-medis?idPasien=${idPasien}`);
        const data = await res.json();
        if (data.success) setRekamMedisList(data.data);
    };

    const handleSelectPatient = async (kunjungan: EnrichedKunjungan) => {
        setSelectedKunjungan(kunjungan);
        if (kunjungan.pasien) {
            await fetchRiwayat(kunjungan.pasien.idPasien);
        }
        setFormData({
            keluhan: '',
            tekananDarah: '',
            detak: '',
            suhu: '',
            beratBadan: '',
            tinggiBadan: '',
            hasilPemeriksaan: '',
            diagnosis: '',
            tindakan: '',
            catatan: '',
        });
        setResepItems([]);
        setIsModalOpen(true);
    };

    const addResepItem = () => {
        setResepItems([...resepItems, { idObat: '', jumlah: 1, aturanPakai: '' }]);
    };

    const updateResepItem = (index: number, field: string, value: string | number) => {
        const updated = [...resepItems];
        updated[index] = { ...updated[index], [field]: value };
        setResepItems(updated);
    };

    const removeResepItem = (index: number) => {
        setResepItems(resepItems.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (!selectedKunjungan || !user) return;

        setIsLoading(true);

        // Create rekam medis
        const rmRes = await fetch('/api/rekam-medis', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                idKunjungan: selectedKunjungan.idKunjungan,
                idDokter: user.idUser,
                keluhan: formData.keluhan,
                tandaVital: {
                    tekananDarah: formData.tekananDarah,
                    detak: parseInt(formData.detak) || 0,
                    suhu: parseFloat(formData.suhu) || 0,
                    beratBadan: parseFloat(formData.beratBadan) || 0,
                    tinggiBadan: parseFloat(formData.tinggiBadan) || 0,
                },
                hasilPemeriksaan: formData.hasilPemeriksaan,
                diagnosis: formData.diagnosis,
                tindakan: formData.tindakan,
                catatan: formData.catatan,
            }),
        });

        const rmData = await rmRes.json();

        if (rmData.success && resepItems.length > 0) {
            // Create resep if there are items
            const validItems = resepItems.filter(item => item.idObat && item.jumlah > 0);
            if (validItems.length > 0) {
                await fetch('/api/resep', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        idRekamMedis: rmData.data.idRekamMedis,
                        idKunjungan: selectedKunjungan.idKunjungan,
                        idDokter: user.idUser,
                        items: validItems,
                    }),
                });
            }
        }

        setIsLoading(false);

        if (rmData.success) {
            setIsModalOpen(false);
            fetchAntrean();
            alert('Rekam medis berhasil disimpan');
        } else {
            alert(rmData.error);
        }
    };

    const calculateAge = (birthDate: Date) => {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
        return age;
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Antrean Pasien</h1>
                    <p className="text-slate-500">Pasien menunggu pemeriksaan hari ini</p>
                </div>

                {/* Queue Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {antrean.length === 0 ? (
                        <div className="col-span-full">
                            <Card>
                                <div className="text-center py-8">
                                    <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <p className="text-slate-500">Tidak ada pasien dalam antrean</p>
                                </div>
                            </Card>
                        </div>
                    ) : (
                        antrean.map((k) => (
                            <div
                                key={k.idKunjungan}
                                className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer"
                                onClick={() => handleSelectPatient(k)}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
                                        {k.nomorAntrean}
                                    </div>
                                    <Badge variant={k.jenisPembayaran === 'bpjs' ? 'success' : 'default'}>
                                        {k.jenisPembayaran.toUpperCase()}
                                    </Badge>
                                </div>
                                <h3 className="font-semibold text-slate-800 text-lg">{k.pasien?.namaLengkap}</h3>
                                <p className="text-sm text-slate-500 mt-1">
                                    {k.pasien?.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} • {k.pasien && calculateAge(k.pasien.tanggalLahir)} tahun
                                </p>
                                <p className="text-sm text-slate-500">No. RM: {k.pasien?.noRM}</p>
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <p className="text-sm text-blue-600 font-medium">{k.poli?.namaPoli}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Examination Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Pemeriksaan Pasien"
                size="xl"
            >
                {selectedKunjungan && selectedKunjungan.pasien && (
                    <div className="space-y-6">
                        {/* Patient Info */}
                        <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                                    {selectedKunjungan.nomorAntrean}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800">{selectedKunjungan.pasien.namaLengkap}</h3>
                                    <p className="text-sm text-slate-600">
                                        {selectedKunjungan.pasien.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} • {calculateAge(selectedKunjungan.pasien.tanggalLahir)} tahun • {selectedKunjungan.pasien.noRM}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-2 border-b border-slate-200">
                            <button
                                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'pemeriksaan' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                                onClick={() => setActiveTab('pemeriksaan')}
                            >
                                Pemeriksaan
                            </button>
                            <button
                                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'riwayat' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                                onClick={() => setActiveTab('riwayat')}
                            >
                                Riwayat ({rekamMedisList.length})
                            </button>
                        </div>

                        {activeTab === 'pemeriksaan' ? (
                            <div className="space-y-4 max-h-96 overflow-y-auto">
                                <Input
                                    label="Keluhan"
                                    value={formData.keluhan}
                                    onChange={(e) => setFormData({ ...formData, keluhan: e.target.value })}
                                    placeholder="Keluhan pasien..."
                                />

                                <div className="grid grid-cols-5 gap-3">
                                    <Input
                                        label="Tekanan Darah"
                                        value={formData.tekananDarah}
                                        onChange={(e) => setFormData({ ...formData, tekananDarah: e.target.value })}
                                        placeholder="120/80"
                                    />
                                    <Input
                                        label="Detak (bpm)"
                                        type="number"
                                        value={formData.detak}
                                        onChange={(e) => setFormData({ ...formData, detak: e.target.value })}
                                    />
                                    <Input
                                        label="Suhu (°C)"
                                        type="number"
                                        step="0.1"
                                        value={formData.suhu}
                                        onChange={(e) => setFormData({ ...formData, suhu: e.target.value })}
                                    />
                                    <Input
                                        label="BB (kg)"
                                        type="number"
                                        value={formData.beratBadan}
                                        onChange={(e) => setFormData({ ...formData, beratBadan: e.target.value })}
                                    />
                                    <Input
                                        label="TB (cm)"
                                        type="number"
                                        value={formData.tinggiBadan}
                                        onChange={(e) => setFormData({ ...formData, tinggiBadan: e.target.value })}
                                    />
                                </div>

                                <Input
                                    label="Hasil Pemeriksaan"
                                    value={formData.hasilPemeriksaan}
                                    onChange={(e) => setFormData({ ...formData, hasilPemeriksaan: e.target.value })}
                                    placeholder="Hasil pemeriksaan fisik..."
                                />

                                <Input
                                    label="Diagnosis"
                                    value={formData.diagnosis}
                                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                    placeholder="Diagnosis pasien..."
                                />

                                <Input
                                    label="Tindakan"
                                    value={formData.tindakan}
                                    onChange={(e) => setFormData({ ...formData, tindakan: e.target.value })}
                                    placeholder="Tindakan yang dilakukan..."
                                />

                                {/* Resep */}
                                <div className="pt-4 border-t border-slate-200">
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="font-medium text-slate-800">Resep Obat</h4>
                                        <Button size="sm" variant="secondary" onClick={addResepItem}>+ Tambah Obat</Button>
                                    </div>
                                    {resepItems.map((item, index) => (
                                        <div key={index} className="flex gap-2 mb-2">
                                            <Select
                                                options={obatList.map(o => ({ value: o.idObat, label: `${o.namaObat} (${o.stok} ${o.satuan})` }))}
                                                value={item.idObat}
                                                onChange={(e) => updateResepItem(index, 'idObat', e.target.value)}
                                                placeholder="Pilih obat..."
                                                className="flex-1"
                                            />
                                            <Input
                                                type="number"
                                                value={item.jumlah}
                                                onChange={(e) => updateResepItem(index, 'jumlah', parseInt(e.target.value))}
                                                className="w-20"
                                                placeholder="Jml"
                                            />
                                            <Input
                                                value={item.aturanPakai}
                                                onChange={(e) => updateResepItem(index, 'aturanPakai', e.target.value)}
                                                className="w-32"
                                                placeholder="3x1"
                                            />
                                            <Button size="sm" variant="danger" onClick={() => removeResepItem(index)}>×</Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {rekamMedisList.length === 0 ? (
                                    <p className="text-slate-500 text-center py-8">Tidak ada riwayat rekam medis</p>
                                ) : (
                                    rekamMedisList.map((rm) => (
                                        <div key={rm.idRekamMedis} className="p-4 rounded-xl border border-slate-200">
                                            <div className="flex justify-between items-start mb-2">
                                                <p className="text-sm font-medium text-slate-800">
                                                    {new Date(rm.tanggalPemeriksaan).toLocaleDateString('id-ID')}
                                                </p>
                                            </div>
                                            <p className="text-sm text-slate-600"><strong>Keluhan:</strong> {rm.keluhan}</p>
                                            <p className="text-sm text-slate-600"><strong>Diagnosis:</strong> {rm.diagnosis}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Batal</Button>
                            <Button onClick={handleSubmit} isLoading={isLoading}>Simpan & Selesai</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </DashboardLayout>
    );
}
