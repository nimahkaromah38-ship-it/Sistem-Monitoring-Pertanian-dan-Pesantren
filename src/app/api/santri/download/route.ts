import * as XLSX from 'xlsx';
import { NextRequest, NextResponse } from 'next/server';
import {
	getSantriByLocation,
	getSantriBySubRole,
	ControllerError,
} from '@/controller';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { type Santri } from '@/types';

export async function GET(request: NextRequest) {
	const session = await getServerSession(authOptions);
	if (
		session &&
		session.user.sub_role !== 'pengurus' &&
		session.user.role !== 'admin'
	) {
		return NextResponse.json(
			{
				status: false,
				message: 'token is invalid',
			},
			{ status: 400 }
		);
	}
	try {
		const location = (session?.user as Santri).location;
		const res = location
			? await getSantriByLocation(
					(session?.user as Santri)?.location as string
			  )
			: await getSantriBySubRole(
					(session?.user.sub_role as string) === 'dosen'
						? 'mahasiswa'
						: 'siswa'
			  );
		if ((res?.data as Santri[]).length > 0) {
			const data = res?.data;
			const sanitizedData = (data as Santri[]).map((doc: Santri) => {
				return {
					'Nama Lengkap': doc.full_name,
					'Nomor Induk': doc.nomor_induk,
					Status: doc.sub_role,
					'Tahun Masuk': doc.tahun_masuk,
					Semester: doc.semester,
					Kelas: doc.kelas,
				};
			});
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

			return new NextResponse(fileBuffer, {
				headers: {
					'Content-Type':
						'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					'Content-Disposition': `attachment; filename="data_santri_${
						(session?.user as Santri)?.location ||
						session?.user.sub_role === 'dosen'
							? 'Mahasiswa'
							: 'Siswa'
					}.xlsx`,
				},
			});
		}
		return NextResponse.json(
			{ status: 'OK', code: 200, message: 'data users masih kosong' },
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
