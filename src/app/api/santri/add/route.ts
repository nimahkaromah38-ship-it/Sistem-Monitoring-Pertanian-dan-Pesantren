import { NextRequest, NextResponse } from 'next/server';
import { tambahSantri, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
	const body = await request.json();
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
		const res = await tambahSantri(body.data);
		return NextResponse.json(
			{ status: 'OK', code: 200, message: res?.message },
			{ status: 200 }
		);
	} catch (e) {
		if (e instanceof ControllerError) {
			return NextResponse.json(
				{
					message:
						'Santri gagal ditambahkan, Santri mungkin sudah terdaftar.',
					code: 400,
					status: e,
				},
				{ status: e.code }
			);
		}
		return NextResponse.json(
			{ status: 'Internal Server Error', code: 500, message: e },
			{ status: 500 }
		);
	}
}
