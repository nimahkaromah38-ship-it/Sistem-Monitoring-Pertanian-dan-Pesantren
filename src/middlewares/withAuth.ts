import {
	NextMiddleware,
	NextRequest,
	NextFetchEvent,
	NextResponse,
} from 'next/server';
import { getToken } from 'next-auth/jwt';
import { Santri, Admin } from '@/types';

const authPage: Array<string> = ['/login'];
const attendancePage: Array<string> = [
	'/dashboard/mahasiswa/absensi',
	'/dashboard/siswa/absensi',
];

export default function withAuth(
	middleware: NextMiddleware,
	requireAuth: string[] = []
) {
	return async (req: NextRequest, next: NextFetchEvent) => {
		const pathName = req.nextUrl.pathname;
		const token = await getToken({
			req,
			secret: process.env.SECRET_TOKEN,
		});
		if (!token && !authPage.includes(pathName)) {
			if (requireAuth.includes(pathName)) {
				const url = new URL('/login', req.url);
				url.searchParams.set('callbackUrl', encodeURI(req.url));
				return NextResponse.redirect(url);
			}
		}

		if (token) {
			if (pathName.startsWith('/dashboard')) {
				if (
					pathName.split('/')[2] !==
					(token._doc as Santri | Admin).sub_role
				) {
					return NextResponse.redirect(
						new URL(
							'/dashboard/' +
								(token._doc as Santri | Admin).sub_role,
							req.url
						)
					);
				}
			}

			if (requireAuth.includes(pathName) && authPage.includes(pathName)) {
				return NextResponse.redirect(
					new URL(
						'/dashboard/' + (token._doc as Santri | Admin).sub_role,
						req.url
					)
				);
			}
		}

		return middleware(req, next);
	};
}
