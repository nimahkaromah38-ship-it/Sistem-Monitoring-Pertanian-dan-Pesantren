import { NextRequest, NextResponse } from 'next/server';
import { deleteSantri, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function DELETE(request: NextRequest) {
	const body: { user_id: string } = await request.json();
	const session = await getServerSession(authOptions);
	if (
		session &&
		session.user.role !== 'admin' &&
		session.user.sub_role !== 'pengurus'
	) {
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}
	try {
		const res = await deleteSantri(body.user_id);
		return NextResponse.json(
			{ status: 'OK', code: 200, message: res?.message },
			{ status: 200 }
		);
	} catch (e) {
		if (e instanceof ControllerError) {
			return NextResponse.json(
				{ message: 'Gagal menghapus data user', code: 400, status: e },
				{ status: e.code }
			);
		}
		return NextResponse.json(
			{ status: 'Internal Server Error', code: 500, message: e },
			{ status: 500 }
		);
	}
}
