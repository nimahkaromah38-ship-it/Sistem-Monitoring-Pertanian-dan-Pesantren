import { NextRequest, NextResponse } from 'next/server';
import { getAllNotifications, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Santri } from '@/types';
import { Types } from 'mongoose';

export async function POST(req: NextRequest) {
	const body = await req.json();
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
		const {
			to,
		}: { to: Types.ObjectId | 'pengurus' | 'admin' | 'santri' | string[] } =
			body;
		const {
			location,
		}: { location: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan' } =
			session?.user as Santri;
		const parameter: [
			Types.ObjectId | 'pengurus' | 'admin' | 'santri' | string[],
			('cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan')?
		] = location ? [to, location] : [to];
		const res = await getAllNotifications(...parameter);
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
