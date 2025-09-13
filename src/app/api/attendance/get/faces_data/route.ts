import { NextRequest, NextResponse } from 'next/server';
import { getFaceRecoginitionData, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Santri } from '@/types';

export async function GET(request: NextRequest) {
	const session = await getServerSession(authOptions);
	if (session && session.user.role !== 'santri') {
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}
	try {
		const res = await getFaceRecoginitionData(
			(session?.user as Santri)._id as string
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
