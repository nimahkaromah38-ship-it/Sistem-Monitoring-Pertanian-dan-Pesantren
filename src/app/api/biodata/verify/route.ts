import { NextRequest, NextResponse } from 'next/server';
import { verifyBiodata, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function POST(reqest: NextRequest) {
	const session = await getServerSession(authOptions);

	if (!session) {
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}
	try {
		const { _id, status_verifikasi, descriptor, alert } =
			await reqest.json();
		const res = await verifyBiodata(
			_id,
			status_verifikasi as 'diterima' | 'ditolak',
			descriptor,
			alert as unknown as string
		);

		return NextResponse.json(
			{ status: 'OK', code: 200, message: res?.message },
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
