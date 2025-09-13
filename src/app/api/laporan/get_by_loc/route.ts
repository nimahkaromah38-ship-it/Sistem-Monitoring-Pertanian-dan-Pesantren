import { NextRequest, NextResponse } from 'next/server';
import { getAllLaporanByLoc, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Santri } from '@/types';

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
		const { type } = await reqest.json();
		const { location } = session.user as Santri;
		const res = await getAllLaporanByLoc(
			location,
			type as 'pengajuan' | 'penjualan'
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
