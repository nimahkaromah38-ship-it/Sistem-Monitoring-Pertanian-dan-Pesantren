import { Document, Types } from 'mongoose';
import { DropdownMenuCheckboxItemProps } from '@radix-ui/react-dropdown-menu';
import * as R from 'react';

//DATABASE SCHEMA
export interface User extends Document {
	full_name: string;
	nomor_induk: number;
	password: string;
	role: 'pengurus' | 'mahasiswa' | 'siswa' | 'admin';
	location?: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
	user_id: string;
	tahun_masuk?: string;
	semester?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';
	kelas?: '10' | '11' | '12';
	originalIndex?: number;
}

export interface Santri extends Document {
	full_name: string;
	nomor_induk: number;
	password: string;
	role: 'santri';
	sub_role: 'mahasiswa' | 'siswa' | 'pengurus';
	location: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
	user_id: string;
	tahun_masuk: number;
	semester?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
	kelas?: 10 | 11 | 12;
	originalIndex?: number;
}

export interface Admin extends Document {
	full_name: string;
	nomor_induk: number;
	password: string;
	role: 'admin';
	sub_role: 'dosen' | 'guru';
	admin_id: string;
}

export interface AccountManager extends Document {
	unik_id: number;
	password: string;
	role: 'accounts_manager';
	sub_role: 'accounts_manager';
}

export interface PengelolaKebun extends Document {
	full_name: string;
	nrp: number;
	password: string;
	role: 'pengelola_kebun';
	sub_role: 'pengelola_kebun';
	pengelola_kebun_id: string;
}

export interface DailySchedule extends Document {
	time: string;
	title: string;
	desc: string;
	location: string;
}

export interface Days extends Document {
	day: string;
	schedules: DailySchedule[];
}
export interface Schedules extends Document {
	location: string;
	days: Days[];
}

export enum StatusAbsen {
	HADIR = 'hadir',
	IZIN = 'izin',
	SAKIT = 'sakit',
	ALPA = 'absen',
}

export enum StatusVerifikasi {
	DITERIMA = 'Diterima',
	DITOLAK = 'Ditolak',
	PENDING = 'Belum dikonfirmasi',
}

export interface Attendance extends Document {
	absensi_id: string;
	santri: Types.ObjectId | Santri;
	jadwal: DailySchedule;
	waktu_absen: Date | string;
	status_absen: StatusAbsen;
	status_verifikasi?: StatusVerifikasi;
	location: {
		longitude: number;
		latitude: number;
	};
	dokumentasi?: string;
	keterangan?: string;
}

export interface Parrent {
	full_name: string;
	nomor_induk: string;
	address: string;
	phone: string;
	job: string;
	income: string;
	education: string;
}

export interface Biodata extends Document, Santri {
	santri: Types.ObjectId | Santri;
	bio_santri: {
		full_name: string;
		pas_foto: string;
		nik: string;
		tanggal_lahir: string;
		tempat_lahir: string;
		jenis_kelamin: 'laki-laki' | 'perempuan';
		alamat: string;
		email: string;
		wa_number: string;
		nisn: string;
	};
	bio_orang_tua: {
		father: Parrent;
		mother: Parrent;
	};

	status_verifikasi?: 'diterima' | 'ditolak' | 'pending';
	alert?: string;
}

export interface Notifications extends Document {
	coll_id?: Types.ObjectId;
	from_id?: Types.ObjectId;
	to_id?: Types.ObjectId;
	from:
		| Types.ObjectId
		| Santri
		| Admin
		| PengelolaKebun
		| 'pengurus'
		| 'dosen'
		| 'guru'
		| 'pengelola_kebun';
	to:
		| Types.ObjectId
		| Santri
		| Admin
		| PengelolaKebun
		| 'santri'
		| 'pengurus'
		| 'dosen'
		| 'guru'
		| 'pengelola_kebun';
	type:
		| 'absensi'
		| 'izin'
		| 'biodata'
		| 'agenda'
		| 'pengajuan'
		| 'laporan_penjualan'
		| 'pengumuman'
		| 'izin';
	location?: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
	timestamp: string;
	user_ref: 'santri' | 'admins' | 'pengelola_kebun';
	collection_ref: 'attendance' | 'bio_data' | 'schedules';
}

export interface Pengajuan extends Document {
	tanggal: string;
	pengaju: string;
	type: 'uang_makan' | 'beras' | 'token_listrik';
	tujuan: 'guru' | 'dosen';
	jumlah: string;
	tenggat: string;
	keterangan: string;
	status: 'diterima' | 'ditolak' | 'pending';
	location: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
}

export interface Penjualan extends Document {
	tanggal_pelaporan: string;
	pelapor: string;
	jenis_penjualan: 'hasil_kebun' | 'wirausaha';
	tujuan_laporan: 'guru' | 'dosen';
	jumlah_penjualan: string;
	lampiran_laporan: string;
	keterangan_laporan: string;
	status: 'diterima' | 'ditolak' | 'pending';
	location: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
}

export interface Pengumuman extends Document {
	tanggal: string;
	pengumum: string;
	location: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan' | 'semua';
	isi: string;
}

export interface IzinSantri extends Document {
	full_name: string;
	nomor_induk: number;
	tanggal_izin: string;
	to_tanggal: string;
	keterangan: string;
	location: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
	status: 'diterima' | 'ditolak' | 'pending';
}

export interface ErrMessChange {
	pas_foto: string | null;
	full_name: string | null;
	nik: string | null;
	tanggal_lahir: string | null;
	tempat_lahir: string | null;
	jenis_kelamin: string | null;
	alamat: string | null;
	email: string | null;
	wa_number: string | null;
	nisn: string | null;
}

export interface ScheduleAggregate {
	_id: Types.ObjectId;
	location: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
	attendanceData: Attendance[];
	day: string;
	schedule: DailySchedule;
}

export interface KebunPresensions extends Document {
	user_id: string;
	nomor_induk: number;
	date: Date;
	status: 'hadir' | 'alpa' | 'sakit' | 'izin';
	keterangan: string;
}

export interface FaceRecognitionData extends Document {
	id_santri: Types.ObjectId;
	full_name: string;
	descriptor: Float32Array;
}

//COMPONENTS TYPES
export type Navigation = {
	title: string;
	href: string;
	icon: ({ isClass }: { isClass: string }) => R.JSX.Element;
};

export type MapList = {
	title: string;
	src: string;
	desc: string;
};

//STATE TYPES
export type MapSwiperCurrent = {
	swiperCurrent: number;
	setSwiperCurrent: (swiperCurrent: number) => void;
};

export type ListUserByLoc = {
	users: User[] | null;
	setUsers: (users: User[]) => void;
};

export type ModalState = {
	isOpen: boolean;
	setIsOpen: (isOpen: boolean) => void;
};

export type SantriDetailState = {
	santri: Santri | null;
	setSantri: (user: any) => void;
	setFullName: (full_name: string) => void;
	setNomorInduk: (nomor_induk: number) => void;
	setRole: (role: string) => void;
	setLocation: (location: string) => void;
	setTahunMasuk: (tahun_masuk: number) => void;
	setSemester: (semester: number) => void;
	setKelas: (kelas: number) => void;
};

export type DayPositionState = {
	isDay: string | null;
	setIsDay: (isDay: string) => void;
};

export type BiodataState = Array<{
	id: string;
	label: string;
	info: string;
	value?: string;
}>;

export type BiodataState2 = {
	biodata: Biodata | null;
	setBiodata: (biodata: Biodata | null) => void;
};

export type NotificationsTypestate = {
	notificationsInfo: {
		_id: string;
		type: Notifications['type'];
		coll_id: string;
	} | null;
	setNotificationsInfo: (
		infoAbsensi: {
			_id: string;
			type: Notifications['type'];
			coll_id: string;
		} | null
	) => void;
};

export type ScheduleInfo = {
	judul_kegiatan: string;
	lokasi_kegiatan: string;
	deskripsi_kegiatan: string;
	waktu_mulai: string;
	waktu_selesai: string;
	hari: string;
	_id: string;
};

export type ScheduleInfoState = {
	scheduleInfo: ScheduleInfo | null;
	setScheduleInfo: (schedule: ScheduleInfo | null) => void;
	setJudulKegiatan: (judul_kegiatan: string) => void;
	setLokasiKegiatan: (lokasi_kegiatan: string) => void;
	setDeskripsiKegiatan: (deskripsi_kegiatan: string) => void;
};

export type AttendanceInfoState = {
	attendanceInfo: Attendance | null;
	setAttendanceInfo: (attendance: Attendance | null) => void;
};

export type IzinInfoState = {
	izinInfo: IzinSantri | null;
	setIzinInfo: (izin: IzinSantri | null) => void;
};

export type PengajuanInfoState = {
	pengajuanInfo: Pengajuan | null;
	setPengajuanInfo: (pengajuan: Pengajuan | null) => void;
};

export type PenjualanInfoState = {
	penjualanInfo: Penjualan | null;
	setPenjualanInfo: (penjualan: Penjualan | null) => void;
};

export type PengumumanInfoState = {
	pengumumanInfo: Pengumuman | null;
	setPengumumanInfo: (pengumuman: Pengumuman | null) => void;
};

//STATE VALIDATE TYPES
export type FormValidation = {
	full_name: string | null;
	nomor_induk: string | null;
	password: string | null;
	role: string | null;
	location: string | null;
	tahun_masuk: string | null;
	semester_kelas: string | null;
};

export type ZodUserValidate = {
	nomor_induk: number;
	role: string;
	full_name: string;
	password: string;
	location: string;
	tahun_masuk: string;
	kelas?: string;
	semester?: string;
	user_id?: string;
};

export type ZodSantriValidate = {
	nomor_induk: number;
	role: string;
	sub_role: string;
	full_name: string;
	password: string;
	location: string;
	tahun_masuk: number;
	kelas?: number;
	semester?: number;
	user_id?: string;
};

// AGGREGATE TYPES

// CONTROLLER DATA

export interface SantriEditDataController {
	full_name?: string;
	nomor_induk?: number;
	password?: string;
	role?: 'admin' | 'mahasiswa' | 'siswa' | 'acceptor';
	location?: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan';
	user_id?: string;
	tahun_masuk?: string;
	semester?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';
	kelas?: '10' | '11' | '12';
}

// CONTROLLER RETURN TYPE

export interface ControllerAddSantri {
	status: boolean;
	code: number;
	message: string;
	data: ZodUserValidate | unknown;
}

export interface ControllerUploadUser {
	status: boolean;
	code: number;
	message: string;
}

export interface ControllerGetSantriByLoc {
	status: boolean;
	code: number;
	message: string;
	data: Santri[] | unknown;
}

export interface ControllerGetScheduleByLoc extends ControllerGetSantriByLoc {
	data: Schedules | unknown;
}

export interface ControllerUpdateSantri {
	status: boolean;
	code: number;
	message: string;
}

export interface ControllerDeleteUser extends ControllerUpdateSantri {}

export interface ControllerPostScheduleData {
	judul_kegiatan: string;
	location: string;
	desc: string;
	jam: {
		waktu_mulai: {
			jam: string;
			menit: string;
		};
		waktu_selesai: {
			jam: string;
			menit: string;
		};
	};
	hari: string;
}

export interface ControllerPostSchedule {
	status: boolean;
	code: number;
	message: string;
}

// API REQUEST

export interface APIAddUserReq {
	secret: string;
	data: ZodUserValidate;
}

export interface APIUpdateUserReq {
	secret: string;
	data: SantriEditDataController;
}

export interface fetcherRequest {
	data: any;
	url: string;
	method: 'GET' | 'POST' | 'PUT' | 'DELETE';
	cache: 'no-store' | 'force-cache' | undefined;
}

// UI PROPS
export type Checked = DropdownMenuCheckboxItemProps['checked'];

declare global {
	var System: {
		out: {
			println: (...args: any[]) => void;
			debug: (text: string) => void;
		};
	};
}

export {};
