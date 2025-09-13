import * as XLSX from 'xlsx';
import { NextRequest, NextResponse } from 'next/server';
import {
	getSantriByLocation,
	getSantriBySubRole,
	ControllerError,
} from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Attendance, type Santri } from '@/types';

export async function POST(request: NextRequest) {
	const { data, role } = await request.json();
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
		if ((data as Attendance[]).length > 0) {
			console.log(data);
			const sanitizedData = (data as Attendance[]).map(
				(doc: Attendance) => {
					if (['mahasiswa', 'siswa'].includes(role)) {
						return {
							'Status Absen': doc.status_absen,
							'Waktu Absen': doc.waktu_absen,
							Jadwal: `${doc.jadwal.title} (${doc.jadwal.time})`,
						};
					}
					return {
						'Nama Santri': (doc.santri as Santri).full_name,
						'Nomor Induk': (doc.santri as Santri).nomor_induk,
						'Status Absen': doc.status_absen,
						'Waktu Absen': doc.waktu_absen,
						Jadwal: `${doc.jadwal.title} (${doc.jadwal.time})`,
					};
				}
			);
			console.log(sanitizedData);
			const worksheet = XLSX.utils.json_to_sheet(sanitizedData);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(
				workbook,
				worksheet,
				`data_santri_${(session?.user as Santri)?.location}`
			);

			const fileBuffer = XLSX.write(workbook, {
				bookType: 'xlsx',
				type: 'buffer',
			});

			console.log(fileBuffer);

			return new NextResponse(fileBuffer, {
				headers: {
					'Content-Type':
						'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					'Content-Disposition': `attachment; filename="DataAbsensi.xlsx`,
				},
			});
		}
		return NextResponse.json(
			{ status: 'OK', code: 200, message: 'data absensi masih kosong' },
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
