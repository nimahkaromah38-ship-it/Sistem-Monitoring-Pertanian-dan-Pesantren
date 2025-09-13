import { NextRequest, NextResponse } from 'next/server';
import { addMultipleAttendance, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Santri, Attendance } from '@/types';

export async function POST(request: NextRequest) {
	const body: { data: Attendance[]; scheduleInfo: any; date: string } =
		await request.json();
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
		const res = await addMultipleAttendance(
			body?.data,
			body?.scheduleInfo,
			session?.user?._id as string,
			body?.date
		);
		return NextResponse.json(
			{ status: 'OK', code: 200, message: res },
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
