import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/db';
import { ApiResponse, User } from '@/types';

// POST /api/auth - Login
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { username, password } = body;

        if (!username || !password) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Username dan password harus diisi',
            }, { status: 400 });
        }

        const user = users.find(
            u => u.username === username && u.password === password && u.aktif
        );

        if (!user) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Username atau password salah',
            }, { status: 401 });
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json<ApiResponse<Omit<User, 'password'>>>({
            success: true,
            data: userWithoutPassword,
            message: 'Login berhasil',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
