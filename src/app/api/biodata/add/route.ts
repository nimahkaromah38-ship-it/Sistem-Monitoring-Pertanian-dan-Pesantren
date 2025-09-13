import { NextRequest, NextResponse } from 'next/server';
import { insertBiodata, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Santri } from '@/types';

export async function POST(request: NextRequest) {
	const { biodata, timestamp, id } = await request.json();
	const session = await getServerSession(authOptions);
	const location = (session?.user as Santri).location;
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
		biodata.santri = (session?.user as Santri)._id;
		const sub_role = (session?.user as Santri).sub_role;

		const res = await insertBiodata(
			biodata,
			location,
			timestamp,
			id,
			sub_role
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
