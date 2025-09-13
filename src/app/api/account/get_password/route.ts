import { NextRequest, NextResponse } from 'next/server';
import { getPassword, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { AccountManager, Santri } from '@/types';

export async function POST(request: NextRequest) {
	const { password_acm, nomor_induk, role } = await request.json();
	const session = await getServerSession(authOptions);
	if (session && session.user.role !== 'accounts_manager') {
		console.log('token is invalid');
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}
	try {
		const { unik_id } = session?.user as AccountManager;
		const res = await getPassword(
			password_acm,
			nomor_induk,
			role,
			String(unik_id)
		);
		return NextResponse.json(
			{ status: 'OK', code: 200, message: res?.message, data: res?.data },
			{ status: 200 }
		);
	} catch (e) {
		if (e instanceof ControllerError) {
			return NextResponse.json(
				{
					message: JSON.parse(e.message),
					code: e.code,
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
