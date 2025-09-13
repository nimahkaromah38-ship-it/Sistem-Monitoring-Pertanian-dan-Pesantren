// Suggested code may be subject to a license. Learn more: ~LicenseLog:1161550479.
import {
	SantriSchema,
	AdminSchema,
	PengelolaKebunSchema,
	SchedulesSchema,
	AttendanceSchema,
	FaceDatasetsSchema,
	BiodataSchema,
	NotificationsSchema,
	AccountsManagerSchema,
	PengajuanSchema,
	PenjualanSchema,
	PengumumanSchema,
	IzinSantriSchema,
} from '@/schema';
import type {
	User,
	Santri,
	Admin,
	PengelolaKebun,
	Schedules,
	ZodSantriValidate,
	ControllerAddSantri,
	ControllerGetSantriByLoc,
	ControllerUpdateSantri,
	ControllerDeleteUser,
	ControllerUploadUser,
	SantriEditDataController,
	ControllerGetScheduleByLoc,
	ControllerPostScheduleData,
	DailySchedule,
	ControllerPostSchedule,
	Days,
	Attendance,
	ScheduleAggregate,
	Biodata,
	Notifications,
	Pengajuan,
	Penjualan,
	Pengumuman,
	IzinSantri,
} from '@/types';
import {
	StatusAbsenSchema,
	DocumentationAbsenSchema,
	FormAttendanceSchema,
	KeteranganAbsenSchema,
	LocationValidationSchema,
	BiodataValidateOnServerSchema,
	AddMhsSchema,
	AddSiswaSchema,
	UploadMhsSchema,
	UploadSiswaSchema,
} from '@/lib/zod';
import mongoose, { Types } from 'mongoose';
import CryptoJS from 'crypto-js';
import { date, ZodError } from 'zod';
import { v4 } from 'uuid';
import { type UpdateResult, type DeleteResult, ObjectId } from 'mongodb';
import { resolve } from 'path/posix';
import { ca, el, fi, id, is } from 'date-fns/locale';
import momentTz from 'moment-timezone';
import { sub } from 'date-fns';
import { format } from 'path';
import { start } from 'repl';
import { DateTime } from 'luxon';

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
	throw new Error(
		'Please define the MONGODB_CONNECTION_URI environment variable'
	);
}

let isConnected = false;

export const connectToDB = async () => {
	if (isConnected) return;

	try {
		await mongoose.connect(MONGODB_URI);
		isConnected = true;
	} catch (error) {
		console.error('Failed to connect to MongoDB', error);
		throw error;
	}
};
// config
const santriModel =
	mongoose.models.santri || mongoose.model('santri', SantriSchema);
const adminModel =
	mongoose.models.admins || mongoose.model('admins', AdminSchema);
const pengelolaKebunModel =
	mongoose.models.pengelola_kebun ||
	mongoose.model('pengelola_kebun', PengelolaKebunSchema);
const schedulesModel =
	mongoose.models.schedules || mongoose.model('schedules', SchedulesSchema);
const attendanceModel =
	mongoose.models.attendance ||
	mongoose.model('attendance', AttendanceSchema);
const faceDatasetsModel =
	mongoose.models.face_datasets ||
	mongoose.model('face_datasets', FaceDatasetsSchema);
const biodataModel =
	mongoose.models.bio_data || mongoose.model('bio_data', BiodataSchema);
const notificationsModel =
	mongoose.models.notifications ||
	mongoose.model('notifications', NotificationsSchema);
const accountsManagerModel =
	mongoose.models.accounts_manager ||
	mongoose.model('accounts_manager', AccountsManagerSchema);
const pengajuanModel =
	mongoose.models.pengajuan || mongoose.model('pengajuan', PengajuanSchema);
const penjualanModel =
	mongoose.models.penjualan || mongoose.model('penjualan', PenjualanSchema);
const pengumumanModel =
	mongoose.models.pengumuman ||
	mongoose.model('pengumuman', PengumumanSchema);
const izinSantriModel =
	mongoose.models.izin_santri ||
	mongoose.model('izin_santri', IzinSantriSchema);

export class ControllerError extends Error {
	constructor(public code: number, public message: string) {
		super(message);
		this.name = 'User Validation Error';
	}
}

function isCurrentTimeInRange(timeRange: string, now: string): boolean {
	const [startTime, endTime] = timeRange.split(' - ');
	const [startHour, startMinute] = startTime.split('.').map(Number);
	const [endHour, endMinute] = endTime.split('.').map(Number);

	const nowHours = Number(now.split(', ')[1].split('.')[0]);
	const nowMinutes = Number(now.split(', ')[1].split('.')[1]);

	const currentMinutes = nowHours * 60 + nowMinutes;
	const startMinutes = startHour * 60 + startMinute;
	const endMinutes = endHour * 60 + endMinute;

	return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
}

const timeToMinutes = (time: string) => {
	const [hours, minutes] = time.split('.').map(Number);
	return hours * 60 + minutes;
};

const isOverlapping = (newTime: string, schedules: DailySchedule[]) => {
	const [newStart, newEnd] = newTime.split(' - ').map(timeToMinutes);

	return schedules.some((schedule) => {
		const [start, end] = schedule.time.split(' - ').map(timeToMinutes);
		return !(newEnd <= start || newStart >= end);
	});
};

export const compare = async (
	nomor: number,
	pass: string,
	role: 'santri' | 'admin' | 'pengelola_kebun' | 'accounts_manager',
	sub_role:
		| 'mahasiswa'
		| 'siswa'
		| 'pengurus'
		| 'dosen'
		| 'guru'
		| 'pengelola_kebun'
		| 'accounts_manager'
): Promise<Santri | Admin | PengelolaKebun | false> => {
	try {
		await connectToDB();
		let user: Santri | Admin | PengelolaKebun | null;
		if (role === 'santri') {
			user = await santriModel.findOne({ nomor_induk: nomor });
		} else if (role === 'admin') {
			user = await adminModel.findOne({ nomor_induk: nomor });
		} else if (role === 'pengelola_kebun') {
			user = await pengelolaKebunModel.findOne({ nrp: nomor });
		} else if (role === 'accounts_manager') {
			user = await accountsManagerModel.findOne({ unik_id: nomor });
		} else {
			user = null;
		}
		if (user) {
			if (
				CryptoJS.AES.decrypt(
					user.password,
					process.env.BEARER_TOKEN || ''
				).toString(CryptoJS.enc.Utf8) === pass &&
				user.role === role &&
				user.sub_role === sub_role
			) {
				return user;
			} else {
				console.error('password is not valid');
				return false;
			}
		} else return false;
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			500,
			JSON.stringify({
				status: false,
				code: 500,
				message: 'failed to login',
				data: e,
			})
		);
	}
};

export const getAllNotifications = async (
	to: Types.ObjectId | 'pengurus' | 'admin' | 'santri' | string[],
	location?: 'cikarag' | 'cilempuyang' | 'cipetir' | 'pesahangan'
) => {
	try {
		await connectToDB();
		let receiver: any = to;
		if (typeof to === 'object') receiver = { $in: [...(to as string[])] };
		const parameter = location
			? { to: receiver, location }
			: { to: receiver };
		const notifications: Notifications[] = await notificationsModel.find(
			parameter
		);
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data notifkasi',
			data: notifications,
		};
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			500,
			JSON.stringify({
				status: false,
				code: 500,
				message: 'Gagal mendapatkan data notifikasi',
				data: e,
			})
		);
	}
};

/**
 * SANTRI MANAGEMENT
 * @param data
 * @returns
 */
export const tambahSantri = async (
	data: Santri
): Promise<ControllerAddSantri | void> => {
	try {
		await connectToDB();
		let validate: any;
		if ('semester' in data) {
			validate = AddMhsSchema.parse(data);
			validate.semester = Number(validate.semester);
		} else {
			validate = AddSiswaSchema.parse(data);
			validate.kelas = Number(validate.kelas);
		}
		validate.tahun_masuk = Number(validate.tahun_masuk);
		const checkingSantri: Santri | null = await santriModel.findOne({
			nomor_induk: validate.nomor_induk,
			sub_role: validate.sub_role,
		});
		if (!checkingSantri) {
			validate.password = CryptoJS.AES.encrypt(
				validate.password,
				process.env.BEARER_TOKEN || ''
			).toString();
			const user = await santriModel.create({
				user_id: v4(),
				...validate,
			});
			return {
				status: true,
				code: 200,
				message: 'Santri berhasil ditambahkan',
				data: user,
			};
		} else {
			console.error('santri already exist');
			console.error('error');
			throw new Error(
				JSON.stringify({
					status: false,
					code: 400,
					message:
						'Santri dengan nomor induk tersebut sudah terdaftar',
				})
			);
		}
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Santri gagal ditambahkan',
				data: e,
			})
		);
	}
};

/**
 * @param location
 * @returns
 */

export const getSantriByLocation = async (
	location: string
): Promise<ControllerGetSantriByLoc | void> => {
	try {
		await connectToDB();
		const users: Santri[] | null = await santriModel.find({
			$or: [
				{ location, sub_role: 'mahasiswa' },
				{ location, sub_role: 'siswa' },
			],
		});
		if (users) {
			return {
				status: true,
				code: 200,
				message: 'Berhasil mendapatkan data santri',
				data: users,
			};
		} else {
			console.error('error');
			throw new Error(
				JSON.stringify({
					status: false,
					code: 404,
					message: 'Belum ada santri terdaftar di lokasi ini.',
				})
			);
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Lokasi Tidak valid',
				data: e,
			})
		);
	}
};

export const getSantriBySubRole = async (
	sub_role: string
): Promise<ControllerGetSantriByLoc | void> => {
	try {
		await connectToDB();
		const users: Santri[] | null = await santriModel.find({
			$or: [
				{ sub_role },
				{ semester: { $ne: '' }, sub_role: 'pengurus' },
			],
		});
		if (users) {
			return {
				status: true,
				code: 200,
				message: 'Berhasil mendapatkan data santri',
				data: users,
			};
		} else {
			console.error('error');
			throw new Error(
				JSON.stringify({
					status: false,
					code: 404,
					message: 'Belum ada santri terdaftar.',
				})
			);
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Terjadi kesalahan',
				data: e,
			})
		);
	}
};

/**
 * @param data
 * @returns
 */

export const updateSantri = async (
	data: SantriEditDataController
): Promise<ControllerUpdateSantri | void> => {
	try {
		await connectToDB();
		let user_id: string | undefined;
		if ('user_id' in data) {
			user_id = data.user_id;
			delete data.user_id;
		}
		if ('password' in data) {
			data.password = CryptoJS.AES.encrypt(
				data.password as string,
				process.env.BEARER_TOKEN || ''
			).toString();
		}
		const updateSantri: UpdateResult<mongoose.Document> =
			(await santriModel.updateOne(
				{ user_id },
				{ $set: { ...data } },
				{ new: true }
			)) as UpdateResult<mongoose.Document>;
		if (updateSantri.acknowledged) {
			return {
				status: true,
				code: 200,
				message: 'Santri berhasil diedit',
			};
		} else {
			console.error('error');
			throw new Error(
				JSON.stringify({
					status: false,
					code: 400,
					message: 'Santri gagal di edit',
				})
			);
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			500,
			JSON.stringify({
				status: false,
				code: 500,
				message: 'Kesalahan saat mengedit data santri',
				data: e,
			})
		);
	}
};

/**
 * @param user_id
 * @returns
 */

export const deleteSantri = async (
	user_id: string
): Promise<ControllerDeleteUser | void> => {
	try {
		await connectToDB();

		const deleteSantri: DeleteResult = (await santriModel.deleteOne({
			user_id,
		})) as DeleteResult;
		if (deleteSantri.acknowledged) {
			return {
				status: true,
				code: 200,
				message: 'Data Santri berhasil di hapus',
			};
		} else {
			console.error('error');
			throw new Error(
				JSON.stringify({
					status: false,
					code: 400,
					message: 'Data Santri gagal di hapus',
				})
			);
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			500,
			JSON.stringify({
				status: false,
				code: 500,
				message: 'Kesalahan saat menghapus data Santri',
				data: e,
			})
		);
	}
};

/**
 * @param data
 * @returns
 */

export const uploadSantri = async (
	data: Santri[]
): Promise<ControllerUploadUser | void> => {
	try {
		await connectToDB();
		let dataSiswa: Santri[] = [];
		let dataMhs: Santri[] = [];
		for (const item of data) {
			item.password = `${item.full_name.replace(/\s+/g, '')}/NM:/${
				item.nomor_induk
			}#${item.tahun_masuk}?${item.role}`;
			item.tahun_masuk = item.tahun_masuk;

			if ('semester' in item) {
				item.semester = item.semester;
				dataMhs.push(item);
			} else if ('kelas' in item) {
				item.kelas = item.kelas;
				dataSiswa.push(item);
			}
		}

		let validateDataMhs: any = UploadMhsSchema.parse(dataMhs);
		let validateDataSiswa: any = UploadSiswaSchema.parse(dataSiswa);
		let validate: Santri[] = [...validateDataMhs, ...validateDataSiswa];

		for (const user of validate) {
			user.user_id = v4();
			user.password = CryptoJS.AES.encrypt(
				user.password,
				process.env.BEARER_TOKEN || ''
			).toString();
		}

		const operations = validate.map((user) => ({
			insertOne: {
				document: user,
			},
			filter: {
				nomor_induk: user.nomor_induk,
				sub_role: user.sub_role,
			},
		}));
		const existingUsers = await santriModel.find({
			nomor_induk: { $in: validate.map((u) => u.nomor_induk) },
			sub_role: { $in: validate.map((u) => u.sub_role) },
		});
		const existingUserIds = new Set(
			existingUsers.map((u) =>
				JSON.stringify({ ni: u.nomor_induk, r: u.sub_role })
			)
		);
		const filteredOperations = operations.filter(
			(op) =>
				!existingUserIds.has(
					JSON.stringify({
						ni: op.filter.nomor_induk,
						r: op.filter.sub_role,
					})
				)
		);
		if (filteredOperations.length === 0) {
			throw new ControllerError(
				400,
				JSON.stringify({
					status: false,
					code: 400,
					message: 'Santri telah terdaftar semua',
				})
			);
		}
		await santriModel.bulkWrite(filteredOperations);
		return {
			status: true,
			code: 200,
			message: 'Data Santri Berhasil Di Upload',
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		if (e instanceof ControllerError) {
			throw e;
		}
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message:
					'Data Santri gagal diupload, Periksa Kembali format datanya.',
			})
		);
	}
};

/**
 * Schedule Controller
 *
 *
 *
 *
 */

export const getScheduleByLocation = async (
	location: string
): Promise<ControllerGetScheduleByLoc | void> => {
	try {
		await connectToDB();
		const schedule: Schedules | null = await schedulesModel.findOne({
			location,
		});
		if (schedule) {
			return {
				status: true,
				code: 200,
				message: 'Berhasil mendapatkan jadwal di ' + schedule.location,
				data: schedule,
			};
		} else {
			console.error('error');
			throw new Error(
				JSON.stringify({
					status: false,
					code: 404,
					message: 'Belum ada jadwal di lokasi ini.',
				})
			);
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Lokasi Tidak valid',
				data: e,
			})
		);
	}
};

/**
 * Schedule Controller
 *
 *
 *
 *
 */

export const tambahJadwal = async (
	location: string,
	data: ControllerPostScheduleData
): Promise<ControllerPostSchedule | void> => {
	try {
		await connectToDB();
		const schedule: Schedules | null = await schedulesModel.findOne({
			location,
		});
		const isTime = `${data.jam.waktu_mulai.jam}.${data.jam.waktu_mulai.menit} - ${data.jam.waktu_selesai.jam}.${data.jam.waktu_selesai.menit}`;
		if (schedule) {
			const checkHari = schedule.days.filter(
				(item) => item.day === data.hari
			)[0];
			const indexOfHari = schedule.days.findIndex(
				(item) => item.day === data.hari
			);
			if (checkHari && indexOfHari !== -1) {
				const checkJam = checkHari.schedules.filter(
					(item) => item.time === isTime
				)[0];
				if (!checkJam) {
					if (!isOverlapping(isTime, checkHari.schedules)) {
						schedule.days[indexOfHari].schedules.push({
							time: isTime,
							desc: data.desc,
							title: data.judul_kegiatan,
							location: data.location,
						} as DailySchedule);
						const res = await schedulesModel.updateOne(
							{ location },
							{ $set: schedule }
						);
						if (res.acknowledged) {
							return {
								status: true,
								code: 200,
								message:
									'Berhasil menambahkan jadwal di ' +
									location +
									' pada hari ' +
									data.hari +
									' pada waktu ' +
									isTime,
							};
						} else {
							throw new Error(
								'Gagal menambahkan Jadwal pada hari ' +
									data.hari +
									' pada waktu ' +
									isTime
							);
						}
					} else {
						throw new Error(
							'Jadwal pada hari ' +
								data.hari +
								' pada waktu ' +
								isTime +
								' Bentrok dengan waktu lain.'
						);
					}
				} else {
					throw new Error(
						'Jadwal pada hari ' +
							data.hari +
							' pada waktu ' +
							isTime +
							' Sudah ada.'
					);
				}
			} else {
				schedule.days.push({
					day: data.hari,
					schedules: [
						{
							time: isTime,
							desc: data.desc,
							location: data.location,
							title: data.judul_kegiatan,
						},
					],
				} as Days);
				const res = await schedulesModel.updateOne(
					{ location },
					{ $set: schedule }
				);
				if (res.acknowledged) {
					return {
						status: true,
						code: 200,
						message:
							'Berhasil menambahkan jadwal di ' +
							location +
							' pada hari ' +
							data.hari +
							' pada waktu ' +
							isTime,
					};
				} else {
					throw new Error(
						'Gagal menambahkan Jadwal pada hari ' +
							data.hari +
							' pada waktu ' +
							isTime
					);
				}
			}
		} else {
			await schedulesModel.create({
				location,
				days: [
					{
						day: data.hari,
						schedules: [
							{
								time: isTime,
								title: data.judul_kegiatan,
								desc: data.desc,
								location: data.location,
							},
						],
					},
				],
			});
			return {
				status: true,
				code: 200,
				message:
					'Berhasil menambahkan jadwal di ' +
					location +
					' pada hari ' +
					data.hari +
					' pada waktu ' +
					isTime,
			};
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: (e as Error)?.message || 'Gagal menambahkan jadwal',
				data: e,
			})
		);
	}
};

export const editSchedule = async (
	location: string,
	data: ControllerPostScheduleData,
	_id: string
) => {
	try {
		await connectToDB();
		const isTime = `${data.jam.waktu_mulai.jam}.${data.jam.waktu_mulai.menit} - ${data.jam.waktu_selesai.jam}.${data.jam.waktu_selesai.menit}`;
		const schedule: Schedules | null = await schedulesModel.findOne({
			location,
		});

		if (schedule) {
			const hariIni = schedule.days.filter(
				(item) => item.day === data.hari
			)[0];
			const indexOfHari = schedule.days.findIndex(
				(item) => item.day === data.hari
			);
			const indexOfSchedule = hariIni.schedules.findIndex(
				(item: DailySchedule) => (item._id as any).toString() === _id
			);
			hariIni.schedules.splice(indexOfSchedule, 1);
			if (
				hariIni &&
				indexOfHari !== -1 &&
				indexOfSchedule !== -1 &&
				!isOverlapping(isTime, hariIni.schedules)
			) {
				const updatedSchedule: UpdateResult<Schedules> =
					await schedulesModel.updateOne(
						{
							location,
							'days.day': data.hari,
							'days.schedules._id': _id,
						},
						{
							$set: {
								'days.$[].schedules.$[sched].title':
									data.judul_kegiatan,
								'days.$[].schedules.$[sched].time': isTime,
								'days.$[].schedules.$[sched].desc': data.desc,
								'days.$[].schedules.$[sched].location':
									data.location,
							},
						},
						{
							arrayFilters: [{ 'sched._id': _id }],
							new: true,
						}
					);
				if (updatedSchedule.acknowledged) {
					return {
						status: true,
						code: 200,
						message: 'Berhasil mengedit jadwal',
					};
				} else {
					throw new Error('Gagal mengedit jadwal');
				}
			} else {
				throw new Error(
					'Gagal mengedit Jadwal pada hari ' +
						data.hari +
						' pada waktu ' +
						isTime +
						' Bentrok dengan waktu lain.'
				);
			}
		} else {
			throw new Error('Gagal mengedit jadwal');
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: (e as Error)?.message || 'Gagal mengedit jadwal',
				data: e,
			})
		);
	}
};

export const deleteSchedule = async (
	location: string,
	day: string,
	_id: string
) => {
	try {
		await connectToDB();
		const res = await schedulesModel.updateOne(
			{
				location,
				'days.day': day,
			},
			{
				$pull: {
					'days.$.schedules': { _id },
				},
			},
			{
				new: true,
			}
		);
		if (res.acknowledged) {
			return {
				status: true,
				code: 200,
				message: 'Berhasil menghapus jadwal',
			};
		} else {
			throw new Error('Gagal menghapus data jadwal');
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: (e as Error)?.message || 'Gagal menghapus jadwal',
				data: e,
			})
		);
	}
};

/**
 *
 * @attendance controller
 */

const dataURLtoFile = (dataurl: string, filename: string = '') => {
	const arr = dataurl.split(',');
	const mimeMatch = arr[0].match(/:(.*?);/);
	if (!mimeMatch) return null;
	const mime = mimeMatch[1];
	const extension = mime.split('/')[1];

	filename = `${filename}.${extension}`;

	const bstr = atob(arr[1]);
	let n = bstr.length;
	const u8arr = new Uint8Array(n);
	while (n--) {
		u8arr[n] = bstr.charCodeAt(n);
	}
	return new File([u8arr], filename, { type: mime });
};

export const submitAttendance = async (
	data: Attendance,
	timestamp: string,
	location: string
) => {
	try {
		await connectToDB();

		let res;
		if (data.status_absen === 'hadir') {
			res = FormAttendanceSchema.parseAsync({
				status: data.status_absen,
				documentation: dataURLtoFile(
					data.dokumentasi as string,
					'documentation'
				),
				location: data.location,
			});
		} else {
			res = new Promise((resolve) => resolve(true));
		}

		const date = new Date(data.waktu_absen as Date);
		const options: Intl.DateTimeFormatOptions = {
			timeZone: 'Asia/Jakarta',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
		};

		const formatter = new Intl.DateTimeFormat('id-ID', options);
		const formattedNow = formatter.format(date);

		const [dateformat, hourformat] = formattedNow.split(', ');

		if (
			isCurrentTimeInRange(data.jadwal.time, formattedNow) &&
			(await res)
		) {
			data.santri = new ObjectId(data.santri as Types.ObjectId);
			data.absensi_id = v4();
			data.jadwal._id = new ObjectId(
				CryptoJS.AES.decrypt(
					data.jadwal._id as string,
					data.santri.toString()
				).toString(CryptoJS.enc.Utf8)
			);

			const originalDate = momentTz.tz(data.waktu_absen, 'Asia/Jakarta');

			const [startHour, startMinute] = data.jadwal.time
				.split(' - ')[0]
				.split('.');
			const [endHour, endMinute] = data.jadwal.time
				.split(' - ')[1]
				.split('.');

			const startTime = originalDate.clone().set({
				hour: Number(startHour),
				minute: Number(startMinute),
				second: 0,
				millisecond: 0,
			});
			const endTime = originalDate.clone().set({
				hour: Number(endHour),
				minute: Number(endMinute),
				second: 0,
				millisecond: 0,
			});

			const checkAbsensi: Attendance | null =
				await attendanceModel.findOne({
					santri: data.santri,
					waktu_absen: {
						$gte: startTime,
						$lt: endTime,
					},
				});

			if (!checkAbsensi) {
				const res = await attendanceModel.create(data);
				if (res) {
					if (res._id) {
						await notificationsModel.create({
							coll_id: new ObjectId(res._id as string),
							from_id: new ObjectId(
								data.santri as unknown as string
							),
							from: new ObjectId(
								data.santri as unknown as string
							),
							to: 'pengurus',
							type: 'absensi',
							location,
							timestamp,
							user_ref: 'santri',
							collection_ref: 'attendance',
						});
					}

					return {
						status: true,
						code: 200,
						message: 'Berhasil melakukan absensi',
					};
				} else {
					throw new Error('Gagal melakukan absensi');
				}
			} else {
				throw new Error('Gagal melakukan absensi, Anda sudah absen');
			}
		} else {
			throw new Error('Gagal melakukan absensi, Anda terlambat');
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		if (e instanceof ZodError) {
			throw new ControllerError(
				400,
				JSON.stringify({
					status: false,
					code: 400,
					message: e.errors[0].message,
					data: e,
				})
			);
		}
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message:
					(e as Error)?.message ||
					'Gagal melakukan absensi, harap coba lagi',
				data: e,
			})
		);
	}
};

export const verifyAttendance = async (
	_id: string,
	status_verifikasi: Attendance['status_verifikasi'],
	notif_id: string
) => {
	try {
		await connectToDB();
		const res = await attendanceModel.updateOne(
			{
				_id: new ObjectId(_id),
			},
			{
				$set: {
					status_verifikasi,
				},
			}
		);
		if (res.acknowledged) {
			await notificationsModel.deleteOne({
				_id: new ObjectId(notif_id),
			});
			return {
				status: true,
				code: 200,
				message: 'Berhasil memverifikasi absensi',
				data: res,
			};
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal memverifikasi absensi, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getAttendanceByObjectID = async (_id: string) => {
	try {
		await connectToDB();
		const res: Attendance | null = await attendanceModel.findOne({
			_id: new ObjectId(_id),
		});
		if (!res) throw new Error('Absensi tidak ditemukan');
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data Absensi',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getAttendanceByDaylocAndID = async (
	location: string,
	day: string,
	_id: string
) => {
	try {
		await connectToDB();

		const res: ScheduleAggregate[] = await schedulesModel.aggregate([
			{ $match: { location } },
			{ $limit: 1 },
			{
				$project: {
					location: 1,
					days: {
						$filter: {
							input: '$days',
							as: 'dayObj',
							cond: { $eq: ['$$dayObj.day', day] },
						},
					},
				},
			},
			{ $unwind: '$days' },
			{ $unwind: '$days.schedules' },
			{ $addFields: { dailySchedule: '$days.schedules' } },

			{
				$addFields: {
					startTime: {
						$toDate: {
							$dateFromString: {
								dateString: {
									$concat: [
										{
											$dateToString: {
												format: '%Y-%m-%d',
												date: '$$NOW',
											},
										},
										'T',
										{
											$replaceAll: {
												input: {
													$arrayElemAt: [
														{
															$split: [
																'$days.schedules.time',
																' - ',
															],
														},
														0,
													],
												},
												find: '.',
												replacement: ':',
											},
										},
										':00.000',
									],
								},
								timezone: 'Asia/Jakarta',
							},
						},
					},
					endTime: {
						$toDate: {
							$dateFromString: {
								dateString: {
									$concat: [
										{
											$dateToString: {
												format: '%Y-%m-%d',
												date: '$$NOW',
											},
										},
										'T',
										{
											$replaceAll: {
												input: {
													$arrayElemAt: [
														{
															$split: [
																'$days.schedules.time',
																' - ',
															],
														},
														1,
													],
												},
												find: '.',
												replacement: ':',
											},
										},
										':00.000',
									],
								},
								timezone: 'Asia/Jakarta',
							},
						},
					},
				},
			},
			{
				$lookup: {
					from: 'attendances',
					let: {
						scheduleId: '$dailySchedule._id',
						scheduleTime: '$dailySchedule.time',
						scheduleStartTime: '$startTime',
						scheduleEndTime: '$endTime',
						santriId: new ObjectId(_id),
					},
					pipeline: [
						{
							$match: {
								$expr: {
									$and: [
										{ $eq: ['$santri', '$$santriId'] },
										{
											$eq: [
												{ $toString: '$jadwal._id' },
												{ $toString: '$$scheduleId' },
											],
										},
										{
											$eq: [
												'$jadwal.time',
												'$$scheduleTime',
											],
										},

										{
											$gte: [
												'$waktu_absen',
												'$$scheduleStartTime',
											],
										},
										{
											$lt: [
												'$waktu_absen',
												'$$scheduleEndTime',
											],
										},
									],
								},
							},
						},
					],
					as: 'attendanceData',
				},
			},

			{
				$project: {
					location: 1,
					day: '$days.day',
					schedule: '$dailySchedule',
					attendanceData: 1,
				},
			},
		]);
		return {
			status: true,
			code: 200,
			message: 'Berhasil melakukan absensi',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data absensi, harap coba lagi',
				data: e,
			})
		);
	}
};

export const addMultipleAttendance = async (
	data: Attendance[],
	scheduleInfo: any,
	_id: string,
	date: string
) => {
	try {
		await connectToDB();

		const attendanceData = data.map((item) => {
			return {
				absensi_id: v4(),
				santri: new ObjectId(item._id as string),
				jadwal: {
					time:
						scheduleInfo?.waktu_mulai +
						' - ' +
						scheduleInfo?.waktu_selesai,
					title: scheduleInfo?.judul_kegiatan as string,
					desc: scheduleInfo?.deskripsi_kegiatan as string,
					location: scheduleInfo?.lokasi_kegiatan as string,
					_id: new ObjectId(
						CryptoJS.AES.decrypt(
							scheduleInfo._id as string,
							_id as string
						).toString(CryptoJS.enc.Utf8) as string
					),
				} as DailySchedule,
				waktu_absen: date,
				status_absen: 'absen',
				status_verifikasi: 'Diterima',
			};
		});

		const res = await attendanceModel.insertMany(attendanceData);
		if (res.length === 0) throw new Error('Gagal melakukan absensi');

		return {
			status: true,
			code: 200,
			message: 'Berhasil melakukan absensi',
		};
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data absensi, harap coba lagi',
				data: e,
			})
		);
	}
};

export const aggregateAttendanceSantri = async (
	location: string,
	startTime: string,
	endTime: string
) => {
	try {
		await connectToDB();

		const startOfDay = new Date(startTime);
		const endOfDay = new Date(endTime);

		const options: Intl.DateTimeFormatOptions = {
			timeZone: 'America/Los_Angeles',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false,
		};

		const formatter = new Intl.DateTimeFormat('en-US', options);
		const startFormatted = formatter.format(startOfDay);
		const endFormatted = formatter.format(endOfDay);

		const [startMonth, startDay, startYear] = startFormatted
			.split(', ')[0]
			.split('/')
			.map(Number);
		const [startHour, startMinute] = startFormatted
			.split(', ')[1]
			.split(':')
			.map(Number);

		const [endMonth, endDay, endYear] = endFormatted
			.split(', ')[0]
			.split('/')
			.map(Number);
		const [endHour, endMinute] = endFormatted
			.split(', ')[1]
			.split(':')
			.map(Number);

		console.log(startDay, endDay);

		const startDate = new Date(
			Date.UTC(
				startYear,
				startMonth - 1,
				startDay,
				startHour,
				startMinute,
				0,
				0
			)
		);
		const endDate = new Date(
			Date.UTC(endYear, endMonth - 1, endDay, endHour, endMinute, 0, 0)
		);

		if (startDate.getDate() > endDate.getDate()) {
			startDate.setDate(endDate.getDate());
		}

		const result = await attendanceModel.aggregate([
			{
				$addFields: {
					waktu_absen_parts: {
						$dateToParts: {
							date: '$waktu_absen',
							timezone: 'America/Los_Angeles',
						},
					},
				},
			},
			{
				$match: {
					$or: [
						{ status_absen: 'hadir' },
						{ status_absen: 'izin' },
						{ status_absen: 'sakit' },
						{ status_absen: 'absen' },
					],
					waktu_absen: {
						$gte: startDate,
						$lte: endDate,
					},
				},
			},
			{
				$lookup: {
					from: 'santri',
					localField: 'santri',
					foreignField: '_id',
					as: 'santri',
				},
			},
			{
				$unwind: '$santri',
			},
			{
				$match: {
					'santri.location': location,
				},
			},
		]);

		const santri = await santriModel.find({
			location,
			sub_role: { $ne: 'pengurus' },
		});

		const filtered = santri.filter((item) => {
			const isResult = result.find(
				(res) => res.santri._id.toString() === item._id.toString()
			);

			return !isResult;
		});

		console.log(result);

		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: filtered,
		};
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const historyAttendance = async (
	location: string,
	startTime: string,
	endTime: string
) => {
	try {
		await connectToDB();

		const startOfDay = new Date(startTime);
		const endOfDay = new Date(endTime);

		const options: Intl.DateTimeFormatOptions = {
			timeZone: 'America/Los_Angeles',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false,
		};

		const formatter = new Intl.DateTimeFormat('en-US', options);
		const startFormatted = formatter.format(startOfDay);
		const endFormatted = formatter.format(endOfDay);

		const [startMonth, startDay, startYear] = startFormatted
			.split(', ')[0]
			.split('/')
			.map(Number);
		const [startHour, startMinute] = startFormatted
			.split(', ')[1]
			.split(':')
			.map(Number);

		const [endMonth, endDay, endYear] = endFormatted
			.split(', ')[0]
			.split('/')
			.map(Number);
		const [endHour, endMinute] = endFormatted
			.split(', ')[1]
			.split(':')
			.map(Number);

		console.log(startDay, endDay);

		const startDate = new Date(
			Date.UTC(
				startYear,
				startMonth - 1,
				startDay,
				startHour,
				startMinute,
				0,
				0
			)
		);
		const endDate = new Date(
			Date.UTC(endYear, endMonth - 1, endDay, endHour, endMinute, 0, 0)
		);

		if (startDate.getDate() > endDate.getDate()) {
			startDate.setDate(endDate.getDate());
		}

		const result = await attendanceModel.aggregate([
			{
				$addFields: {
					waktu_absen_parts: {
						$dateToParts: {
							date: '$waktu_absen',
							timezone: 'America/Los_Angeles',
						},
					},
				},
			},
			{
				$match: {
					$or: [
						{ status_absen: 'hadir' },
						{ status_absen: 'izin' },
						{ status_absen: 'sakit' },
						{ status_absen: 'absen' },
					],
					waktu_absen: {
						$gte: startDate,
						$lte: endDate,
					},
				},
			},
			{
				$lookup: {
					from: 'santri',
					localField: 'santri',
					foreignField: '_id',
					as: 'santri',
				},
			},
			{
				$unwind: '$santri',
			},
			{
				$match: {
					'santri.location': location,
				},
			},
		]);

		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: result,
		};
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getAttendanceBySubRole = async (
	sub_role: string,
	location?: string,
	santri?: string
) => {
	try {
		await connectToDB();

		const attendances = await attendanceModel
			.find()
			.populate({
				path: 'santri',
				options: { lean: true },
			})
			.lean();

		const cleanAttendances = attendances.filter((item) => item?.santri);
		console.log(cleanAttendances);

		let filtered;
		let totalSantri;
		if (location) {
			totalSantri = await santriModel.find({
				location,
				sub_role: { $ne: 'pengurus' },
			});
			filtered = cleanAttendances.filter(
				(item) => item.santri?.location === location
			);
		} else if (santri) {
			totalSantri = await santriModel.find({
				_id: new ObjectId(santri),
			});

			filtered = cleanAttendances.filter((item) => {
				return (item.santri._id as any).toString() === santri;
			});
		} else {
			totalSantri = await santriModel.find({ sub_role });
			filtered = cleanAttendances.filter(
				(item) => item.santri.sub_role === sub_role
			);
		}

		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: {
				totalSantri: totalSantri.length,
				total: filtered.length,
				data: filtered,
				dataSantri: totalSantri,
			},
		};
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

/**
 *
 *
 *
 * @models datasets
 */

export const getFaceRecoginitionData = async (_id: string) => {
	try {
		await connectToDB();
		const res = await faceDatasetsModel.findOne({
			id_santri: new ObjectId(_id),
		});
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

// biodata handler

export const getBiodata = async (_id: string) => {
	try {
		await connectToDB();

		const res: Biodata | null = await biodataModel
			.findOne({
				santri: new ObjectId(_id),
			})
			.populate('santri');

		if (!res) {
			throw new Error('Biodata tidak ditemukan');
		}
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const insertBiodata = async (
	biodata: Biodata,
	location: string,
	timestamp: string,
	id?: string,
	sub_role?: string
) => {
	try {
		await connectToDB();

		const isBiodata = await BiodataValidateOnServerSchema.parseAsync(
			biodata.bio_santri
		);
		(biodata as unknown as Biodata).santri = new ObjectId(
			biodata.santri as unknown as string
		);

		if (sub_role === 'pengurus') {
			(biodata as unknown as Biodata).status_verifikasi = 'diterima';
		} else {
			(biodata as unknown as Biodata).status_verifikasi = 'pending';
		}

		const res = await biodataModel.findByIdAndUpdate(
			new ObjectId(id as string),
			{ $set: biodata },
			{ new: true, upsert: true }
		);

		if (res._id) {
			if (sub_role !== 'pengurus') {
				await notificationsModel.create({
					coll_id: new ObjectId(res._id as string),
					from_id: new ObjectId(biodata.santri as unknown as string),
					from: new ObjectId(biodata.santri as unknown as string),
					to: 'pengurus',
					type: 'biodata',
					location,
					timestamp,
					user_ref: 'santri',
					collection_ref: 'bio_data',
				});
			}
		}
		return {
			status: true,
			code: 200,
			message: 'Berhasil menambahkan biodata',
		};
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		if (e instanceof ZodError) {
			console.error(e.errors);
		}
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal menambahkan biodata, harap coba lagi',
				data: e,
			})
		);
	}
};

export const updateBiodata = async (biodata: Biodata) => {
	try {
		await connectToDB();
		const isBiodata = await BiodataValidateOnServerSchema.parseAsync(
			biodata
		);
		const exist: Biodata | null = await biodataModel.findOne({
			_id: biodata.santri,
		});
		if (!exist) {
			throw new Error('Biodata tidak ditemukan');
		}
		(isBiodata as unknown as Biodata).status_verifikasi = 'pending';
		const res = await biodataModel.updateOne(
			{
				_id: biodata.santri,
			},
			{
				$set: {
					...isBiodata,
				},
			}
		);

		// if (res._id) {
		// 	if (sub_role !== 'pengurus') {
		// 		await notificationsModel.create({
		// 			coll_id: new ObjectId(res._id as string),
		// 			from_id: new ObjectId(biodata.santri as unknown as string),
		// 			from: new ObjectId(biodata.santri as unknown as string),
		// 			to: 'pengurus',
		// 			type: 'biodata',
		// 			location,
		// 			timestamp,
		// 			user_ref: 'santri',
		// 			collection_ref: 'bio_data',
		// 		});
		// 	}
		// }
		return {
			status: true,
			code: 200,
			message: 'Berhasil mengubah biodata',
			data: res,
		};
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mengubah biodata, harap coba lagi',
				data: e,
			})
		);
	}
};

export const verifyBiodata = async (
	_id: string,
	status_verifikasi: Biodata['status_verifikasi'],
	descriptor?: Float32Array,
	alert?: string
) => {
	try {
		await connectToDB();
		const exist: Biodata | null = await biodataModel
			.findOne({
				_id: new ObjectId(_id),
			})
			.populate('santri');

		if (!exist) {
			throw new Error('Biodata tidak ditemukan');
		}

		const setter = alert
			? { alert, status_verifikasi }
			: { status_verifikasi };
		const res = await biodataModel.updateOne(
			{
				_id,
			},
			{
				$set: setter,
			}
		);

		if (res.acknowledged) {
			if (status_verifikasi === 'diterima') {
				const upFace = await faceDatasetsModel.updateOne(
					{
						id_santri: new ObjectId(
							exist.santri._id as unknown as string
						),
					},
					{
						$set: {
							full_name: exist.bio_santri.full_name,
							descriptor,
						},
					},
					{ upsert: true }
				);

				if (!upFace.acknowledged) {
					throw new Error(
						'Gagal memverifikasi biodata, harap coba lagi'
					);
				}
			}
			const success = await notificationsModel.deleteOne({
				from: exist.santri._id,
				to: 'pengurus',
				type: 'biodata',
				location: (exist.santri as unknown as Santri).location,
			});
			if (success.acknowledged) {
				return {
					status: true,
					code: 200,
					message: 'Berhasil memverifikasi biodata',
				};
			} else {
				throw new Error('Gagal memverifikasi biodata, harap coba lagi');
			}
		}
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal memverifikasi biodata, harap coba lagi',
			})
		);
	}
};

export const addAdmin = async (admin: Admin) => {
	try {
		await connectToDB();
		admin.admin_id = v4();
		admin.password = CryptoJS.AES.encrypt(
			admin.password,
			process.env.BEARER_TOKEN || ''
		).toString();
		const exist = await adminModel.findOne({
			nomor_induk: admin.nomor_induk,
		});
		if (exist) {
			throw new Error('Admin sudah terdaftar');
		}
		const res = await adminModel.create(admin);
		return {
			status: true,
			code: 200,
			message: 'Berhasil menambahkan admin',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal menambahkan admin, harap coba lagi',
				data: e,
			})
		);
	}
};

export const submitLaporan = async (
	data:
		| (Pengajuan & { logistik: string })
		| Penjualan
		| (IzinSantri & { role: string }),
	timestamp: Date,
	_id: string,
	location: string,
	type: 'pengajuan' | 'penjualan' | 'izin'
) => {
	try {
		await connectToDB();

		data.location = location as Pengajuan['location'];
		data.status = 'pending';
		let tujuan = '';

		if (type === 'pengajuan') {
			(data as Pengajuan).keterangan =
				(data as Pengajuan)?.keterangan || ' ';
			(data as Pengajuan).type = (
				data as Pengajuan & { logistik: string }
			)?.logistik as Pengajuan['type'];
			tujuan = (data as Pengajuan).tujuan;
		} else if (type === 'penjualan') {
			(data as Penjualan).keterangan_laporan =
				(data as Penjualan)?.keterangan_laporan || ' ';
			tujuan = (data as Penjualan).tujuan_laporan;
		} else {
			(data as IzinSantri).keterangan =
				(data as IzinSantri)?.keterangan || ' ';
			tujuan =
				(data as IzinSantri & { role: string }).role === 'mahasiswa'
					? 'dosen'
					: 'guru';
		}

		let res;
		switch (type) {
			case 'izin':
				res = await izinSantriModel.create(data);
				break;
			case 'pengajuan':
				res = await pengajuanModel.create(data);
				break;
			case 'penjualan':
				res = await penjualanModel.create(data);
				break;
		}

		if (res) {
			await notificationsModel.create({
				coll_id: new ObjectId(res._id as string),
				from_id: new ObjectId(_id as unknown as string),
				from: new ObjectId(_id as unknown as string),
				to: tujuan,
				type: type === 'penjualan' ? 'laporan_penjualan' : type,
				location,
				timestamp,
				user_ref: 'santri',
				collection_ref: type === 'izin' ? 'izin_santri' : type,
			});
		}
		return {
			status: true,
			code: 200,
			message: 'Berhasil mengirim laporan',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mengirim laporan, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getLaporanInfo = async (
	_id: string,
	type: 'pengajuan' | 'penjualan'
) => {
	try {
		await connectToDB();

		let res;

		if (type === 'pengajuan') {
			res = await pengajuanModel.findOne({
				_id: new ObjectId(_id),
			});
		} else {
			res = await penjualanModel.findOne({
				_id: new ObjectId(_id),
			});
		}

		if (!res) {
			throw new Error('Biodata tidak ditemukan');
		}
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const submitPengumuman = async (
	data: Pengumuman,
	timestamp: Date,
	_id: string
) => {
	try {
		await connectToDB();

		const res = await pengumumanModel.create(data);

		if (res) {
			await notificationsModel.create({
				coll_id: new ObjectId(res._id as string),
				from_id: new ObjectId(_id as unknown as string),
				from: new ObjectId(_id as unknown as string),
				to: 'santri',
				type: 'pengumuman',
				location: data.location === 'semua' ? '' : data.location,
				timestamp,
				user_ref: 'santri',
				collection_ref: 'pengumuman',
			});
		}
		return {
			status: true,
			code: 200,
			message: 'Berhasil mengirim Pengumuman',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mengirim pengumuman, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getPengumuman = async (_id: string) => {
	try {
		await connectToDB();

		const res: Pengumuman | null = await pengumumanModel.findOne({
			_id: new ObjectId(_id),
		});

		if (!res) {
			throw new Error('Pengumuman tidak ditemukan');
		}
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

/***
 *
 *
 * 688ed179cd6681d61ae3d3fb
 * 688ed179cd6681d61ae3d3fb
 */

export const getPassword = async (
	pw_acm: string,
	nomor_induk: string,
	role: string,
	unik_id: string
) => {
	try {
		await connectToDB();

		const pass = await accountsManagerModel
			.findOne({ unik_id: unik_id })
			.select('password');
		const dec_pass = CryptoJS.AES.decrypt(
			pass.password,
			process.env.BEARER_TOKEN || ''
		).toString(CryptoJS.enc.Utf8);

		if (!dec_pass || dec_pass !== pw_acm) {
			throw new Error('Password Anda salah');
		}
		let model;
		switch (role) {
			case 'dosen':
			case 'guru':
				model = adminModel;
				break;

			case 'mahasiswa':
			case 'siswa':
			case 'pengurus':
				model = santriModel;
				break;
		}

		if (!model) {
			throw new Error('Role tidak ditemukan');
		} else {
			const res = await model
				.findOne({
					nomor_induk,
				})
				.select('password');

			if (!res) {
				throw new Error('Data tidak ditemukan');
			} else {
				const password = CryptoJS.AES.decrypt(
					res.password,
					process.env.BEARER_TOKEN || ''
				).toString(CryptoJS.enc.Utf8);

				if (password) {
					return {
						status: true,
						code: 200,
						message: 'Berhasil mendapatkan password',
						data: password,
					};
				}
			}
		}
	} catch (e) {
		console.error(e);
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const editPassword = async (
	role: string,
	_id: string,
	data: {
		new_password: string;
		old_password: string;
		confirm_password: string;
	}
) => {
	try {
		await connectToDB();

		console.log(data);

		let model;
		switch (role) {
			case 'admin':
				model = adminModel;
				break;
			case 'accounts_manager':
				model = accountsManagerModel;
				break;
			case 'santri':
				model = santriModel;
				break;
		}

		if (!model) {
			throw new ControllerError(
				400,
				JSON.stringify({
					status: false,
					code: 400,
					message: 'Gagal mengubah password, harap coba lagi',
					data: 'role tidak ditemukan',
				})
			);
		}

		const user = await model?.findOne({ _id: new ObjectId(_id) });

		if (!user) {
			throw new ControllerError(
				400,
				JSON.stringify({
					status: false,
					code: 400,
					message: 'Gagal mengubah password, harap coba lagi',
					data: 'user tidak ditemukan',
				})
			);
		} else {
			console.log(
				CryptoJS.AES.decrypt(
					user.password,
					process.env.BEARER_TOKEN || ''
				).toString(CryptoJS.enc.Utf8),
				data.old_password
			);
			if (
				CryptoJS.AES.decrypt(
					user.password,
					process.env.BEARER_TOKEN || ''
				).toString(CryptoJS.enc.Utf8) === data.old_password
			) {
				await model.updateOne(
					{ _id: new ObjectId(_id) },
					{
						$set: {
							password: CryptoJS.AES.encrypt(
								data.confirm_password,
								process.env.BEARER_TOKEN || ''
							).toString(),
						},
					}
				);
				return {
					status: true,
					code: 200,
					message: 'Berhasil mengubah password',
				};
			} else {
				console.error('password is not valid');
				throw new ControllerError(
					400,
					JSON.stringify({
						status: false,
						code: 400,
						message: 'Gagal mengubah password, harap coba lagi',
						data: 'password is not valid',
					})
				);
			}
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mengubah password, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getIzinInfo = async (_id: string) => {
	try {
		await connectToDB();

		const res: IzinSantri | null = await izinSantriModel.findOne({
			_id: new ObjectId(_id),
		});

		if (!res) {
			throw new Error('izin tidak ditemukan');
		}
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getAllIzinByNi = async (str_nomor_induk: string) => {
	try {
		await connectToDB();

		const nomor_induk = Number(str_nomor_induk);
		const res = await izinSantriModel.find({
			nomor_induk,
		});
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};

export const verifyIzin = async (
	_id: string,
	status: Attendance['status_verifikasi'],
	notif_id: string
) => {
	try {
		await connectToDB();
		const res = await izinSantriModel.updateOne(
			{
				_id: new ObjectId(_id),
			},
			{
				$set: {
					status,
				},
			}
		);
		if (res.acknowledged) {
			await notificationsModel.deleteOne({
				_id: new ObjectId(notif_id),
			});
			return {
				status: true,
				code: 200,
				message: 'Berhasil memverifikasi izin',
				data: res,
			};
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal memverifikasi izin, harap coba lagi',
				data: e,
			})
		);
	}
};

export const verifyLaporan = async (
	_id: string,
	status: Attendance['status_verifikasi'],
	notif_id: string,
	type: 'pengajuan' | 'penjualan'
) => {
	try {
		await connectToDB();
		const model = type === 'pengajuan' ? pengajuanModel : penjualanModel;

		const res = await model.updateOne(
			{
				_id: new ObjectId(_id),
			},
			{
				$set: {
					status,
				},
			}
		);

		if (res.acknowledged) {
			await notificationsModel.deleteOne({
				_id: new ObjectId(notif_id),
			});
			return {
				status: true,
				code: 200,
				message: 'Berhasil memverifikasi Laporan',
				data: res,
			};
		}
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal memverifikasi Laporan, harap coba lagi',
				data: e,
			})
		);
	}
};

export const getAllLaporanByLoc = async (
	location: string,
	type: 'pengajuan' | 'penjualan'
) => {
	try {
		await connectToDB();

		const model = type === 'pengajuan' ? pengajuanModel : penjualanModel;
		const res = await model.find({
			location,
		});
		return {
			status: true,
			code: 200,
			message: 'Berhasil mendapatkan data',
			data: res,
		};
	} catch (e) {
		const error = typeof e === 'string' ? e : JSON.stringify(e as object);
		console.error(error);
		throw new ControllerError(
			400,
			JSON.stringify({
				status: false,
				code: 400,
				message: 'Gagal mendapatkan data, harap coba lagi',
				data: e,
			})
		);
	}
};
