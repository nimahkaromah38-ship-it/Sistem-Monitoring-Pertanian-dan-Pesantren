import { NextRequest, NextResponse } from 'next/server';
import { deleteSchedule, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Santri } from '@/types';
import CryptoJS from 'crypto-js';

export async function DELETE(request: NextRequest) {
	const body = await request.json();
	const session = await getServerSession(authOptions);
	const is_id = CryptoJS.AES.decrypt(
		body._id,
		session?.user?._id as string
	).toString(CryptoJS.enc.Utf8);
	if (session && session.user.sub_role !== 'pengurus') {
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}

	try {
		const res = await deleteSchedule(
			(session?.user as Santri).location,
			body.day,
			is_id
		);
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
