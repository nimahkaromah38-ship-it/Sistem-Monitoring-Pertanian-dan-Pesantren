import { data } from '@/dummy';
import { transform } from 'next/dist/build/swc';
import { z, RefinementCtx } from 'zod';
import { Image } from 'image-js';
import { isValid, parse } from 'date-fns';
import { id } from 'date-fns/locale';

const mustNotNaN: any = (data: number, ctx: RefinementCtx): number => {
	if (isNaN(data)) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'NIM / NIS Harus Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidNum = (data: string, ctx: RefinementCtx): string => {
	if (Number.isNaN(Number(data))) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Masukan hanya nomor',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidYear = (data: number, ctx: RefinementCtx): number => {
	if (data > new Date().getFullYear() || Number(data) < 2000) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Tahun Masuk Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidClass = (data: number, ctx: RefinementCtx): number => {
	if (Number(data) < 10 || Number(data) > 12) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Kelas Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidSemester = (data: number, ctx: RefinementCtx): number => {
	if (Number(data) < 1 || Number(data) > 8) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Semester Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidLocation = (data: string, ctx: RefinementCtx): string => {
	if (
		data !== 'cikarag' &&
		data !== 'cilempuyang' &&
		data !== 'cipetir' &&
		data !== 'pesahangan'
	) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Lokasi Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidStatus = (data: string, ctx: RefinementCtx): string => {
	if (
		data !== '{"role":"santri", "sub_role": "mahasiswa"}' &&
		data !== '{"role":"santri", "sub_role": "siswa"}' &&
		data !== '{"role":"santri", "sub_role": "pengurus"}' &&
		data !== '{"role":"admin", "sub_role": "dosen"}' &&
		data !== '{"role":"admin", "sub_role": "guru"}' &&
		data !== '{"role":"accounts_manager", "sub_role": "accounts_manager"}'
	) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Status Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidRoleSantri = (data: string, ctx: RefinementCtx): string => {
	if (data !== 'santri') {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Role Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidSubRoleSantri = (data: string, ctx: RefinementCtx): string => {
	if (data !== 'mahasiswa' && data !== 'siswa' && data !== 'pengurus') {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Sub Role Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidSubRoleSantriMahasiswa = (
	data: string,
	ctx: RefinementCtx
): string => {
	if (data !== 'mahasiswa' && data !== 'pengurus') {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Sub Role Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidSubRoleSantriSiswa = (
	data: string,
	ctx: RefinementCtx
): string => {
	if (data !== 'siswa' && data !== 'pengurus') {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Sub Role Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidDay = (data: string, ctx: RefinementCtx): string => {
	if (
		[
			'Senin',
			'Selasa',
			'Rabu',
			'Kamis',
			'Jumat',
			'Sabtu',
			'Minggu',
		].indexOf(data) === -1
	) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Hari Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidJam = (data: string, ctx: RefinementCtx): string => {
	if (isNaN(Number(data)) || Number(data) < 0 || Number(data) > 23) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Jam Tidak Valid',
		});
		return z.NEVER;
	}
	return data;
};

const mustValidMenit = (data: string, ctx: RefinementCtx): string => {
	if (isNaN(Number(data)) || Number(data) < 0 || Number(data) > 59) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Menit Tidak Valid',
		});
		return z.NEVER;
	}
	return data;
};

const mustValidAttendanceStatus = (
	data: string,
	ctx: RefinementCtx
): string => {
	const attendance_status = ['hadir', 'alpa', 'sakit', 'izin'];
	if (!attendance_status.includes(data)) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Status Absensi Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const validateImage = async (file: File) => {
	if (!file || !file.type.startsWith('image/')) return false;

	try {
		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);
		const image = await Image.load(arrayBuffer);
		return image !== null;
	} catch (error) {
		console.error(error);
		return false;
	}
};

const mustValidDocumentation = async (
	data: File,
	ctx: RefinementCtx
): Promise<File> => {
	const file_name = data.name.split('.')?.pop()?.toLowerCase();
	const allowedExtensions = ['jpg', 'jpeg', 'png'];
	if (!(data instanceof File && data.type.startsWith('image/'))) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Gambar Tidak Valid',
		});
		return z.NEVER;
	} else if (!allowedExtensions.includes(file_name as string)) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Ekstensi Gambar Tidak Valid',
		});
		return z.NEVER;
	} else if (!(await validateImage(data))) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Gambar Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidPasFoto = async (
	data: string,
	ctx: RefinementCtx
): Promise<string> => {
	const regex = /^data:image\/(png|jpeg|jpg);base64,[A-Za-z0-9+/=]+$/;

	if (!regex.test(data)) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Pas Foto Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

export const FullNameSchema = z
	.string()
	.min(4, 'Masukan Nama Lengkap Yang Benar');
export const NomorIndukSchema = z
	.number()
	.min(1, 'Masukan NIM / NIS Yang Valid')
	.transform(mustNotNaN);
export const PasswordSchema = z
	.string()
	.min(8, 'Password tidak boleh kurang dari 8 karakter')
	.regex(
		/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
		'Password tidak valid (password harus memiliki setidaknya 8 karakter berisi huruf kecil, huruf besar, angka, dan simbol)'
	);
export const RoleSchema = z
	.string()
	.min(1, 'Role Tidak Boleh Kosong')
	.transform(mustValidRoleSantri);
export const SubRoleSchema = z
	.string()
	.min(1, 'Status tidak boleh kosong')
	.transform(mustValidSubRoleSantri);
export const SubRoleSchemaMhs = z
	.string()
	.min(1, 'Status tidak boleh kosong')
	.transform(mustValidSubRoleSantriMahasiswa);
export const SubRoleSchemaSiswa = z
	.string()
	.min(1, 'Status tidak boleh kosong')
	.transform(mustValidSubRoleSantriSiswa);
export const LocationSchema = z
	.string()
	.min(1, 'Lokasi Tidak Boleh Kosong')
	.transform(mustValidLocation);
export const TahunMasukSchema = z
	.number()
	.min(1, 'Tahun Masuk Tidak Boleh Kosong')
	.transform(mustValidYear);
export const SemesterSchema = z
	.number()
	.min(1, 'Semester Tidak Boleh Kosong')
	.transform(mustValidSemester);

export const KelasSchema = z
	.number()
	.min(1, 'Kelas Tidak Boleh Kosong')
	.transform(mustValidClass);

export const AddMhsSchema = z.object({
	nomor_induk: NomorIndukSchema,
	role: RoleSchema,
	sub_role: SubRoleSchemaMhs,
	full_name: FullNameSchema,
	password: PasswordSchema,
	location: LocationSchema,
	tahun_masuk: TahunMasukSchema,
	semester: SemesterSchema,
});

export const AddSiswaSchema = z.object({
	nomor_induk: NomorIndukSchema,
	role: RoleSchema,
	sub_role: SubRoleSchemaSiswa,
	full_name: FullNameSchema,
	password: PasswordSchema,
	location: LocationSchema,
	tahun_masuk: TahunMasukSchema,
	kelas: KelasSchema,
});

export const UploadMhsSchema = z.array(AddMhsSchema);
export const UploadSiswaSchema = z.array(AddSiswaSchema);

/**
 * Login Schema
 *
 *
 *
 */

export const passSchema = z
	.string()
	.min(8, 'Password tidak boleh kurang dari 8 karakter')
	.regex(
		/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
		'Password tidak valid (password harus memiliki setidaknya 8 karakter berisi huruf kecil, huruf besar, angka, dan simbol)'
	);
export const nomorIndukSchema = z
	.number()
	.min(1, 'NIM/NIS/NIDN/NRP tidak boleh kosong');
export const statusSchema = z
	.string()
	.min(1, 'Status tidak boleh kosong')
	.transform(mustValidStatus);

export const loginSchema = z.object({
	nomor_induk: nomorIndukSchema,
	password: passSchema,
	status: statusSchema,
});

/**
 *
 *
 *
 *
 */

export const JudulKegiatanScheduleSchema = z
	.string()
	.min(1, 'Judul Kegiatan Tidak Boleh Kosong');

export const LokasiKegiatanScheduleSchema = z
	.string()
	.min(1, 'Lokasi Kegiatan Tidak Boleh Kosong');

export const DeskripsiKegiatanScheduleSchema = z
	.string()
	.min(1, 'Deskripsi Kegiatan Tidak Boleh Kosong');

export const HariKegiatanScheduleSchema = z
	.string()
	.min(1, 'Hari Kegiatan Tidak Boleh Kosong')
	.transform(mustValidDay);

export const JamStartKegiatanScheduleSchema = z
	.string()
	.min(1, 'Jam Mulai Kegiatan Tidak Boleh Kosong')
	.transform(mustValidJam);

export const JamEndKegiatanScheduleSchema = z
	.string()
	.min(1, 'Jam Selesai Kegiatan Tidak Boleh Kosong')
	.transform(mustValidJam);

export const MenitStartKegiatanScheduleSchema = z
	.string()
	.min(1, 'Menit Mulai Kegiatan Tidak Boleh Kosong')
	.transform(mustValidMenit);

export const MenitEndKegiatanScheduleSchema = z
	.string()
	.min(1, 'Menit Selesai Kegiatan Tidak Boleh Kosong')
	.transform(mustValidMenit);

export const JamScheduleSchema = z.object({
	waktu_mulai: z.object({
		jam: JamStartKegiatanScheduleSchema,
		menit: MenitStartKegiatanScheduleSchema,
	}),
	waktu_selesai: z.object({
		jam: JamEndKegiatanScheduleSchema,
		menit: MenitEndKegiatanScheduleSchema,
	}),
});

export const FormScheduleSchema = z.object({
	judul_kegiatan: JudulKegiatanScheduleSchema,
	location: LokasiKegiatanScheduleSchema,
	jam: JamScheduleSchema,
	desc: DeskripsiKegiatanScheduleSchema,
	hari: HariKegiatanScheduleSchema,
});

/**
 *
 * @attendance Schema
 */

export const StatusAbsenSchema = z
	.enum(['hadir', 'izin', 'sakit', 'alpa'])
	.transform(mustValidAttendanceStatus);

export const DocumentationAbsenSchema = z
	.instanceof(File)
	.transform(mustValidDocumentation);

export const KeteranganAbsenSchema = z
	.string()
	.min(1, 'Keterangan tidak boleh kosong');

export const LocationValidationSchema = z.object({
	latitude: z.number(),
	longitude: z.number(),
});

export const FormAttendanceSchema = z.object({
	status: StatusAbsenSchema,
	documentation: DocumentationAbsenSchema,
	location: LocationValidationSchema,
});

/**
 *
 *
 * @biodata Schema
 */

const mustValidWANumberChange = (data: string, ctx: RefinementCtx) => {
	if (Number.isNaN(Number(data))) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Nomor WhatsApp Tidak Valid',
		});
		return z.NEVER;
	} else if (data.length >= 16 || data.length <= 6) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message:
				data.length <= 6
					? 'Nomor Whatsapp terlalu pendek'
					: 'Nomor Whatsapp terlalu panjang',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidWANumber = async (data: string, ctx: RefinementCtx) => {
	if (Number.isNaN(Number(data))) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Nomor WhatsApp Tidak Valid',
		});
		return z.NEVER;
	}
	const res = await fetch('/api/tools/validate_wa_number', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			wa_number: data,
		}),
		cache: 'no-store',
	});
	if (res.status !== 200) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Nomor WhatsApp Tidak Valid',
		});
		return z.NEVER;
	}
	const check = await res.json();
	if (!check?.result) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Nomor WhatsApp Tidak Valid',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidWANumberOnServer = async (data: string, ctx: RefinementCtx) => {
	if (Number.isNaN(Number(data))) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Nomor WhatsApp Tidak Valid',
		});
		return z.NEVER;
	}
	const baseUrl = process.env.BASE_URL || 'http://localhost:8910';
	const res = await fetch(baseUrl + '/api/tools/validate_wa_number', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			wa_number: data,
		}),
		cache: 'no-store',
	});
	if (res.status !== 200) {
		const check = await res.json();
		console.log(check);
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Terjadi masalah saat memvalidasi nomor WhatsApp',
		});
		return z.NEVER;
	}
	const check = await res.json();
	if (!check?.result) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Nomor WhatsApp Tidak Terdaftar',
		});
		return z.NEVER;
	} else {
		return data;
	}
};

const mustValidTanggalLahir = (data: string, ctx: RefinementCtx) => {
	const parsed = parse(data, 'EEEE, dd MMMM yyyy', new Date(), {
		locale: id,
	});
	if (!isValid(parsed)) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			message: 'Tanggal Lahir Tidak Valid',
		});
		return z.NEVER;
	}
	return data;
};

export const JenisKelaminSchema = z.enum(['jk_laki', 'jk_pr']);

export const ValidateWhatsappNumberSchema = z
	.string({ required_error: 'Nomor WhatsApp Tidak Boleh Kosong' })
	.min(1, 'Nomor WhatsApp Tidak Boleh Kosong')
	.transform(mustValidWANumber);

export const ValidateWhatsappNumberOnServerSchema = z
	.string({ required_error: 'Nomor WhatsApp Tidak Boleh Kosong' })
	.min(1, 'Nomor WhatsApp Tidak Boleh Kosong')
	.transform(mustValidWANumberOnServer);

export const ValidateWhatsappNumberChangeSchema = z
	.string({ required_error: 'Nomor WhatsApp Tidak Boleh Kosong' })
	.min(1, 'Nomor WhatsApp Tidak Boleh Kosong')
	.transform(mustValidWANumberChange);

export const NomorSchema = z
	.string({ required_error: 'Kolom ini Tidak Boleh Kosong' })
	.min(1, 'Kolom ini Tidak Boleh Kosong')
	.transform(mustValidNum);

export const TempatLahirSchema = z
	.string({ required_error: 'Tempat Lahir Tidak Boleh Kosong' })
	.min(1, 'Tempat Lahir Tidak Boleh Kosong');

export const TanggalLahirSchema = z
	.string({ required_error: 'Tanggal Lahir Tidak Boleh Kosong' })
	.transform(mustValidTanggalLahir);

export const AlamatSchema = z
	.string({ required_error: 'Alamat Tidak Boleh Kosong' })
	.min(1, 'Alamat Tidak Boleh Kosong');

export const EmailSchema = z
	.string({ required_error: 'Email Tidak Boleh Kosong' })
	.min(1, 'Email Tidak Boleh Kosong')
	.email('Email Tidak Valid');

export const PasFotoSchema = z
	.string({ required_error: 'Pas Foto Tidak Boleh Kosong' })
	.transform(mustValidPasFoto);

export const FormBiodataSchema = z.object({
	pas_foto: PasFotoSchema,
	full_name: FullNameSchema,
	nisn: NomorSchema,
	nik: NomorSchema,
	jenis_kelamin: JenisKelaminSchema,
	tempat_lahir: TempatLahirSchema,
	tanggal_lahir: TanggalLahirSchema,
	alamat: AlamatSchema,
	wa_number: ValidateWhatsappNumberSchema,
	email: EmailSchema,
});

export const BiodataValidateOnServerSchema = z.object({
	pas_foto: PasFotoSchema,
	full_name: FullNameSchema,
	nisn: NomorSchema,
	nik: NomorSchema,
	jenis_kelamin: JenisKelaminSchema,
	tempat_lahir: TempatLahirSchema,
	tanggal_lahir: TanggalLahirSchema,
	alamat: AlamatSchema,
	wa_number: ValidateWhatsappNumberOnServerSchema,
	email: EmailSchema,
});
