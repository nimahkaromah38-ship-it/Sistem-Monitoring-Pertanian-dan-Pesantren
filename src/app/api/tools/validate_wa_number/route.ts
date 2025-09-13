import { NextResponse, NextRequest } from 'next/server';

const WA_VALIDATE_API_URL = process.env.WA_VALIDATE_API_URL || '';
const SECRET_WA_VALIDATE_API_URL = process.env.SECRET_WA_VALIDATE_API_URL || '';

class NumberWaError extends Error {
	constructor(public code: number, public message: string) {
		super(message);
		this.name = 'Number WA Validation Error';
	}
}

export async function POST(request: NextRequest) {
	const { wa_number } = await request.json();

	try {
		const fetchOption: RequestInit = {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				num: wa_number,
				secret: SECRET_WA_VALIDATE_API_URL,
			}),
		};
		const res: Response = await fetch(WA_VALIDATE_API_URL, fetchOption);

		if (res && res.status === 200) {
			const result = await res.json();
			if (result.result) {
				return NextResponse.json(
					{
						status: 'OK',
						code: 200,
						message: 'Nomor Whatsapp valid dan terdaftar',
						result: true,
					},
					{ status: 200 }
				);
			} else {
				throw new NumberWaError(
					400,
					JSON.stringify({
						status: false,
						code: 400,
						message:
							'Nomor Whatsapp tidak valid atau belum terdaftar',

						data: '',
					})
				);
			}
		} else {
			throw new NumberWaError(
				res.status,
				JSON.stringify({
					status: false,
					code: 400,
					message: 'Ada masalah pada server',

					data: '',
				})
			);
		}
	} catch (e) {
		if (e instanceof NumberWaError) {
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
