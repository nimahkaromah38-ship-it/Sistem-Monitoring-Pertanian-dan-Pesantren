import { Schema } from 'mongoose';
import type {
	Santri,
	Admin,
	PengelolaKebun,
	Schedules,
	Attendance,
	FaceRecognitionData,
	Biodata,
	Notifications,
	Parrent,
	AccountManager,
	Pengajuan,
	Penjualan,
	Pengumuman,
	IzinSantri,
} from '@/types';

export const SantriSchema: Schema<Santri> = new Schema(
	{
		full_name: { type: String, required: true },
		password: { type: String, required: true },
		nomor_induk: { type: Number, required: true },
		role: { type: String, required: true },
		sub_role: { type: String, required: true },
		user_id: { type: String, required: true },
		location: { type: String, required: true },
		tahun_masuk: { type: Number, required: true },
		semester: { type: Number, required: false },
		kelas: { type: Number, required: false },
	},
	{
		collection: 'santri',
	}
);

export const AdminSchema: Schema<Admin> = new Schema(
	{
		full_name: { type: String, required: true },
		password: { type: String, required: true },
		nomor_induk: { type: Number, required: true },
		role: { type: String, required: true },
		sub_role: { type: String, required: true },
		admin_id: { type: String, required: true },
	},
	{
		collection: 'admins',
	}
);

export const AccountsManagerSchema: Schema<AccountManager> = new Schema(
	{
		password: { type: String, required: true },
		unik_id: { type: Number, required: true },
		role: { type: String, required: true },
		sub_role: { type: String, required: true },
	},
	{
		collection: 'accounts_manager',
	}
);

export const PengelolaKebunSchema: Schema<PengelolaKebun> = new Schema(
	{
		full_name: { type: String, required: true },
		password: { type: String, required: true },
		nrp: { type: Number, required: true },
		role: { type: String, required: true },
		sub_role: { type: String, required: true },
		pengelola_kebun_id: { type: String, required: true },
	},
	{
		collection: 'pengelola_kebun',
	}
);

const DailyScheduleSchema = new Schema({
	time: { type: String, required: true },
	title: { type: String, required: true },
	location: { type: String, required: true },
	desc: { type: String, required: true },
});

const DaysSchema = new Schema({
	day: { type: String, required: true },
	schedules: [DailyScheduleSchema],
});

export const SchedulesSchema = new Schema<Schedules>(
	{
		location: { type: String, required: true },
		days: [DaysSchema],
	},
	{
		collection: 'schedules',
	}
);

const LocationSchema = new Schema({
	latitude: { type: Number, required: true },
	longitude: { type: Number, required: true },
});

export const AttendanceSchema = new Schema<Attendance>(
	{
		absensi_id: { type: String, required: true },
		santri: {
			type: Schema.Types.ObjectId,
			ref: 'santri',
			required: true,
		},
		jadwal: DailyScheduleSchema,
		waktu_absen: { type: Date, default: Date.now, required: true },
		status_absen: {
			type: String,
			enum: ['hadir', 'izin', 'sakit', 'absen'],
			required: true,
		},
		status_verifikasi: {
			type: String,
			enum: ['Diterima', 'Ditolak', 'Belum dikonfirmasi'],
			default: 'Belum dikonfirmasi',
			required: true,
		},
		location: LocationSchema,
		dokumentasi: { type: String },
		keterangan: { type: String },
	},
	{
		collection: 'attendances',
	}
);

export const FaceDatasetsSchema = new Schema<FaceRecognitionData>(
	{
		id_santri: {
			type: Schema.Types.ObjectId,
			required: true,
		},
		full_name: {
			type: String,
			required: true,
		},
		descriptor: {
			type: Schema.Types.Mixed,
			required: true,
		},
	},
	{
		collection: 'faces_datasets',
	}
);

export const BioSantriSchema = new Schema<Biodata['bio_santri']>({
	full_name: { type: String, required: true },
	pas_foto: { type: String, required: true },
	nik: { type: String, required: true },
	tanggal_lahir: { type: String, required: true },
	tempat_lahir: { type: String, required: true },
	jenis_kelamin: { type: String, required: true },
	alamat: { type: String, required: true },
	email: { type: String, required: true },
	wa_number: { type: String, required: true },
	nisn: { type: String, required: true },
});

export const ParrentSchema = new Schema<Parrent>({
	full_name: { type: String, required: true },
	nomor_induk: { type: String, required: true },
	address: { type: String, required: true },
	phone: { type: String, required: true },
	job: { type: String, required: true },
	income: { type: String, required: true },
	education: { type: String, required: true },
});

export const BiodataParrentSchema = new Schema<Biodata['bio_orang_tua']>({
	father: {
		type: ParrentSchema,
		required: true,
	},
	mother: {
		type: ParrentSchema,
		required: true,
	},
});

export const BiodataSchema = new Schema<Biodata>(
	{
		santri: {
			type: Schema.Types.ObjectId,
			ref: 'santri',
			required: true,
		},
		bio_santri: {
			type: BioSantriSchema,
			required: true,
		},

		bio_orang_tua: {
			type: BiodataParrentSchema,
			required: true,
		},
		status_verifikasi: { type: String, required: true },
		alert: { type: String, required: false },
	},
	{
		collection: 'bio_data',
	}
);

export const NotificationsSchema = new Schema<Notifications>(
	{
		coll_id: {
			type: Schema.Types.ObjectId,
			required: false,
			refPath: 'collection_ref',
		},
		from_id: {
			type: Schema.Types.ObjectId,
			required: false,
			refPath: 'user_ref',
		},
		to_id: {
			type: Schema.Types.ObjectId,
			required: false,
			refPath: 'user_ref',
		},
		from: { type: Schema.Types.Mixed, required: true },
		to: { type: String, required: true },
		type: { type: String, required: true },
		location: { type: String, required: false },
		timestamp: { type: String, required: true },
		user_ref: {
			type: String,
			required: true,
			enum: ['santri', 'admins', 'pengelola_kebun'],
		},
		collection_ref: {
			type: String,
			required: true,
			enum: [
				'attendance',
				'bio_data',
				'schedules',
				'pengajuan',
				'penjualan',
				'pengumuman',
				'izin_santri',
			],
		},
	},
	{
		collection: 'notifications',
	}
);

export const PengajuanSchema = new Schema<Pengajuan>(
	{
		tanggal: { type: String, required: true },
		pengaju: { type: String, required: true },
		type: { type: String, required: true },
		tujuan: { type: String, required: true },
		jumlah: { type: String, required: true },
		tenggat: { type: String, required: true },
		keterangan: { type: String, required: true },
		status: { type: String, required: true },
		location: { type: String, required: true },
	},
	{
		collection: 'pengajuan',
	}
);

export const PenjualanSchema = new Schema<Penjualan>(
	{
		tanggal_pelaporan: { type: String, required: true },
		pelapor: { type: String, required: true },
		jenis_penjualan: { type: String, required: true },
		tujuan_laporan: { type: String, required: true },
		jumlah_penjualan: { type: String, required: true },
		lampiran_laporan: { type: String, required: true },
		keterangan_laporan: { type: String, required: true },
		status: { type: String, required: true },
		location: { type: String, required: true },
	},
	{
		collection: 'penjualan',
	}
);

export const PengumumanSchema = new Schema<Pengumuman>(
	{
		tanggal: { type: String, required: true },
		pengumum: { type: String, required: true },
		location: { type: String, required: true },
		isi: { type: String, required: true },
	},
	{
		collection: 'pengumuman',
	}
);

export const IzinSantriSchema = new Schema<IzinSantri>(
	{
		full_name: { type: String, required: true },
		nomor_induk: { type: Number, required: true },
		tanggal_izin: { type: String, required: true },
		to_tanggal: { type: String, required: true },
		keterangan: { type: String, required: true },
		location: { type: String, required: true },
		status: { type: String, required: true },
	},
	{
		collection: 'izin_santri',
	}
);
