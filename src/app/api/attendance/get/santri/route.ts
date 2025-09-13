import { NextRequest, NextResponse } from 'next/server';
import { getAttendanceBySubRole, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Santri } from '@/types';

export async function POST(request: NextRequest) {
	const session = await getServerSession(authOptions);
	if (
		session &&
		session.user.role !== 'santri' &&
		session.user.role !== 'admin'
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
		const { sub_role, _id } = session?.user as Santri;
		const res = await getAttendanceBySubRole(
			sub_role,
			undefined,
			_id as string
		);
		return NextResponse.json(
			{ status: 'OK', code: 200, message: res?.message, data: res?.data },
			{ status: 200 }
		);
	} catch (e) {
		console.error(e);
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
