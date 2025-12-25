'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { User, UserRole } from '@/types';

type UserWithoutPassword = Omit<User, 'password'>;

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserWithoutPassword[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        idUser: '',
        username: '',
        password: '',
        namaLengkap: '',
        role: 'pendaftaran' as UserRole,
        aktif: true,
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        const res = await fetch('/api/users');
        const data = await res.json();
        if (data.success) setUsers(data.data);
        setIsLoading(false);
    };

    const handleAdd = () => {
        setIsEditing(false);
        setFormData({
            idUser: '',
            username: '',
            password: '',
            namaLengkap: '',
            role: 'pendaftaran',
            aktif: true,
        });
        setIsModalOpen(true);
    };

    const handleEdit = (user: UserWithoutPassword) => {
        setIsEditing(true);
        setFormData({
            idUser: user.idUser,
            username: user.username,
            password: '',
            namaLengkap: user.namaLengkap,
            role: user.role,
            aktif: user.aktif,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const method = isEditing ? 'PUT' : 'POST';
        const res = await fetch('/api/users', {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });

        const data = await res.json();
        setIsLoading(false);

        if (data.success) {
            setIsModalOpen(false);
            fetchUsers();
            alert(data.message);
        } else {
            alert(data.error);
        }
    };

    const getRoleBadge = (role: UserRole) => {
        const config: Record<UserRole, { variant: 'default' | 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
            pendaftaran: { variant: 'info', label: 'Pendaftaran' },
            dokter: { variant: 'success', label: 'Dokter' },
            apoteker: { variant: 'warning', label: 'Apoteker' },
            kepalaPuskesmas: { variant: 'danger', label: 'Kepala' },
            admin: { variant: 'default', label: 'Admin' },
        };
        return <Badge variant={config[role].variant}>{config[role].label}</Badge>;
    };

    const columns = [
        { key: 'username', header: 'Username' },
        { key: 'namaLengkap', header: 'Nama Lengkap' },
        { key: 'role', header: 'Role', render: (u: UserWithoutPassword) => getRoleBadge(u.role) },
        {
            key: 'aktif',
            header: 'Status',
            render: (u: UserWithoutPassword) => (
                <Badge variant={u.aktif ? 'success' : 'danger'}>
                    {u.aktif ? 'Aktif' : 'Nonaktif'}
                </Badge>
            ),
        },
        {
            key: 'actions',
            header: 'Aksi',
            render: (u: UserWithoutPassword) => (
                <Button size="sm" variant="secondary" onClick={() => handleEdit(u)}>
                    Edit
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
                        <h1 className="text-2xl font-bold text-slate-800">Kelola Pengguna</h1>
                        <p className="text-slate-500">Manajemen akun pengguna sistem</p>
                    </div>
                    <Button onClick={handleAdd}>
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Tambah Pengguna
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-5 gap-4">
                    {(['pendaftaran', 'dokter', 'apoteker', 'kepalaPuskesmas', 'admin'] as UserRole[]).map((role) => (
                        <div key={role} className="p-4 rounded-xl bg-white border border-slate-200">
                            <p className="text-2xl font-bold text-slate-800">
                                {users.filter((u) => u.role === role).length}
                            </p>
                            <p className="text-sm text-slate-500 capitalize">
                                {role === 'kepalaPuskesmas' ? 'Kepala' : role}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Table */}
                <Card title="Daftar Pengguna">
                    <Table
                        columns={columns}
                        data={users}
                        keyExtractor={(u) => u.idUser}
                        isLoading={isLoading}
                        emptyMessage="Tidak ada data pengguna"
                    />
                </Card>
            </div>

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEditing ? 'Edit Pengguna' : 'Tambah Pengguna'}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Username"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        required
                        disabled={isEditing}
                    />
                    <Input
                        label={isEditing ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password'}
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required={!isEditing}
                    />
                    <Input
                        label="Nama Lengkap"
                        value={formData.namaLengkap}
                        onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                        required
                    />
                    <Select
                        label="Role"
                        options={[
                            { value: 'pendaftaran', label: 'Petugas Pendaftaran' },
                            { value: 'dokter', label: 'Dokter' },
                            { value: 'apoteker', label: 'Apoteker' },
                            { value: 'kepalaPuskesmas', label: 'Kepala Puskesmas' },
                            { value: 'admin', label: 'Administrator' },
                        ]}
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    />
                    {isEditing && (
                        <Select
                            label="Status"
                            options={[
                                { value: 'true', label: 'Aktif' },
                                { value: 'false', label: 'Nonaktif' },
                            ]}
                            value={formData.aktif.toString()}
                            onChange={(e) => setFormData({ ...formData, aktif: e.target.value === 'true' })}
                        />
                    )}

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" isLoading={isLoading}>
                            {isEditing ? 'Simpan Perubahan' : 'Tambah Pengguna'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </DashboardLayout>
    );
}
