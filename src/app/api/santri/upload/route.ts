import * as XLSX from 'xlsx';
import { NextRequest, NextResponse } from 'next/server';
import { Santri } from '@/types';
import { uploadSantri, ControllerError } from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export async function PATCH(request: NextRequest) {
	const session = await getServerSession(authOptions);
	if (session && session.user.sub_role !== 'pengurus') {
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}

	const xlsxFile = await request.formData();
	const file = xlsxFile.get('file') as File;
	if (!file) {
		return NextResponse.json(
			{ error: 'No file uploaded' },
			{ status: 400 }
		);
	}

	const base64File = await file.arrayBuffer();
	const fileBuffer = Buffer.from(base64File);
	const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
	const sheetName = workbook.SheetNames[0];
	const worksheet = workbook.Sheets[sheetName];
	const jsonData = XLSX.utils.sheet_to_json(worksheet) as Santri[];

	/**
	 * Nomor Induk
	 * Nama Lengkap
	 * Status
	 * Semester
	 * Kelas
	 * Tahun Masuk
	 */

	for (const user of jsonData) {
		user.location = (session?.user as Santri).location as
			| 'cikarag'
			| 'cilempuyang'
			| 'cipetir'
			| 'pesahangan';
		if (
			!('Nomor Induk' in user) ||
			!('Nama Lengkap' in user) ||
			!('Status' in user) ||
			(!('Semester' in user) && !('Kelas' in user)) ||
			!('Tahun Masuk' in user)
		) {
			return NextResponse.json(
				{
					status: 'Bad Request',
					code: 400,
					message:
						'"Data Santri gagal diupload, Periksa Kembali format datanya."',
				},
				{ status: 400 }
			);
		}

		if (user.Status === 'mahasiswa') {
			if (!('Semester' in user)) {
				return NextResponse.json(
					{
						status: 'Bad Request',
						code: 400,
						message:
							'Data Santri gagal diupload, Periksa Kembali format datanya.',
					},
					{ status: 400 }
				);
			}

			user['semester'] = Number(user.Semester) as
				| 1
				| 2
				| 3
				| 4
				| 5
				| 6
				| 7
				| 8;
			if ('Kelas' in user) delete user.Kelas;
			delete user['Semester'];
		}

		if (user.Status === 'siswa') {
			if (!('Kelas' in user)) {
				return NextResponse.json(
					{
						status: 'Bad Request',
						code: 400,
						message:
							'Data Santri gagal diupload, Periksa Kembali format datanya.',
					},
					{ status: 400 }
				);
			}

			user['kelas'] = Number(user.Kelas) as 10 | 11 | 12;
			if ('Semester' in user) delete user.Semester;
			delete user['Kelas'];
		}

		user.nomor_induk = user['Nomor Induk'] as number;
		user.full_name = user['Nama Lengkap'] as string;
		user.sub_role = user['Status'] as 'mahasiswa' | 'siswa';
		user.role = 'santri';
		user.tahun_masuk = Number(user['Tahun Masuk']);

		delete user['Nomor Induk'];
		delete user['Nama Lengkap'];
		delete user['Status'];
		delete user['Tahun Masuk'];
	}

	try {
		const res = await uploadSantri(jsonData);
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
