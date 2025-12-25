'use client';

import { User } from '@/types';

interface HeaderProps {
    user: Omit<User, 'password'>;
    onLogout: () => void;
}

export default function Header({ user, onLogout }: HeaderProps) {
    const getRoleColor = (role: string) => {
        const colors: Record<string, string> = {
            pendaftaran: 'bg-emerald-100 text-emerald-700',
            dokter: 'bg-blue-100 text-blue-700',
            apoteker: 'bg-purple-100 text-purple-700',
            kepalaPuskesmas: 'bg-orange-100 text-orange-700',
            admin: 'bg-red-100 text-red-700',
        };
        return colors[role] || 'bg-slate-100 text-slate-700';
    };

    const getRoleLabel = (role: string) => {
        const labels: Record<string, string> = {
            pendaftaran: 'Pendaftaran',
            dokter: 'Dokter',
            apoteker: 'Apoteker',
            kepalaPuskesmas: 'Kepala',
            admin: 'Admin',
        };
        return labels[role] || role;
    };

    return (
        <header className="fixed top-0 left-64 right-0 z-30 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200">
            <div className="flex h-full items-center justify-between px-6">
                {/* Search */}
                <div className="relative w-96">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Cari pasien, rekam medis..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-4">
                    {/* Date Display */}
                    <div className="text-right">
                        <p className="text-sm font-medium text-slate-700">
                            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>

                    {/* Notifications */}
                    <button className="relative p-2 rounded-xl hover:bg-slate-100 transition-colors">
                        <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    </button>

                    {/* User Menu */}
                    <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-semibold">
                            {user.namaLengkap.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-700">{user.namaLengkap}</p>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                                {getRoleLabel(user.role)}
                            </span>
                        </div>
                        <button
                            onClick={onLogout}
                            className="p-2 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                            title="Logout"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
