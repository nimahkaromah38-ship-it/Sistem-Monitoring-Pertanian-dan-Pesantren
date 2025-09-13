import { NextResponse, NextRequest } from 'next/server';
import { revalidateTag } from 'next/cache';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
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
	const body = await req.json();
	const { tag } = body;
	if (!tag) {
		return NextResponse.json(
			{ status: 400, message: 'missing' },
			{ status: 400 }
		);
	}
	revalidateTag(tag);
	return NextResponse.json(
		{
			status: 200,
			message: 'success revalidate!',
		},
		{ status: 200 }
	);
}
