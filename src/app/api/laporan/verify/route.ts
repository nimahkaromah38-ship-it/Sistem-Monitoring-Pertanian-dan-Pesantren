import { NextRequest, NextResponse } from 'next/server';
import { verifyLaporan, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function PATCH(request: NextRequest) {
	const { _id, status, notif_id, type } = await request.json();
	const session = await getServerSession(authOptions);
	if (session && session.user.role !== 'admin') {
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}
	try {
		const res = await verifyLaporan(_id, status, notif_id, type);
		return NextResponse.json(
			{ status: 'OK', code: 200, message: res?.message },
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
