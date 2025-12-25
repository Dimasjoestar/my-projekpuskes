import { NextRequest, NextResponse } from 'next/server';
import { users, generateId } from '@/lib/db';
import { ApiResponse, User, UserRole } from '@/types';

// GET /api/users - Get all users (Admin only)
export async function GET() {
    try {
        // Remove passwords from response
        const usersWithoutPassword = users.map(u => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { password, ...userWithoutPassword } = u;
            return userWithoutPassword;
        });

        return NextResponse.json<ApiResponse<Omit<User, 'password'>[]>>({
            success: true,
            data: usersWithoutPassword,
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// POST /api/users - Create new user (Admin only)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { username, password, namaLengkap, role } = body;

        if (!username || !password || !namaLengkap || !role) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Data pengguna tidak lengkap',
            }, { status: 400 });
        }

        // Check if username exists
        const existingUser = users.find(u => u.username === username);
        if (existingUser) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Username sudah digunakan',
            }, { status: 400 });
        }

        // Validate role
        const validRoles: UserRole[] = ['pendaftaran', 'dokter', 'apoteker', 'kepalaPuskesmas', 'admin'];
        if (!validRoles.includes(role)) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Role tidak valid',
            }, { status: 400 });
        }

        const newUser: User = {
            idUser: generateId('USR'),
            username,
            password,
            namaLengkap,
            role,
            aktif: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        users.push(newUser);

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _, ...userWithoutPassword } = newUser;

        return NextResponse.json<ApiResponse<Omit<User, 'password'>>>({
            success: true,
            data: userWithoutPassword,
            message: 'Pengguna berhasil ditambahkan',
        }, { status: 201 });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}

// PUT /api/users - Update user (Admin only)
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { idUser, password, ...updateData } = body;

        if (!idUser) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'ID User diperlukan',
            }, { status: 400 });
        }

        const userIndex = users.findIndex(u => u.idUser === idUser);
        if (userIndex === -1) {
            return NextResponse.json<ApiResponse<null>>({
                success: false,
                error: 'Pengguna tidak ditemukan',
            }, { status: 404 });
        }

        // Update password if provided
        if (password) {
            users[userIndex].password = password;
        }

        // Update other fields
        users[userIndex] = {
            ...users[userIndex],
            ...updateData,
            updatedAt: new Date(),
        };

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _, ...userWithoutPassword } = users[userIndex];

        return NextResponse.json<ApiResponse<Omit<User, 'password'>>>({
            success: true,
            data: userWithoutPassword,
            message: 'Pengguna berhasil diperbarui',
        });
    } catch {
        return NextResponse.json<ApiResponse<null>>({
            success: false,
            error: 'Terjadi kesalahan server',
        }, { status: 500 });
    }
}
