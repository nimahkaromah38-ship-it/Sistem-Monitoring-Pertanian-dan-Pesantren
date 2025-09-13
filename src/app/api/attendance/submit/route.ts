import { NextRequest, NextResponse } from 'next/server';
import { submitAttendance, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Attendance, Santri } from '@/types';

export async function POST(request: NextRequest) {
	const body = await request.json();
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
		const { data, timestamp } = body;
		const { location } = session?.user as Santri;
		const res = await submitAttendance(
			data as Attendance,
			timestamp,
			location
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
