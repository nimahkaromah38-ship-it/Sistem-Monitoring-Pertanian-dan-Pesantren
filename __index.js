import mongoose from 'mongoose';
import { v4 } from 'uuid';
import crypto from 'crypto-js';
import { ObjectId } from 'mongodb';
import fs from 'fs';
import dotenv from 'dotenv';
import momentTz from 'moment-timezone';
import path, { format } from 'path';

dotenv.config();

const URI = process.env.MONGODB_URI;

// const SantriSchema = new mongoose.Schema(
// 	{
// 		full_name: { type: String, required: true },
// 		password: { type: String, required: true },
// 		nomor_induk: { type: Number, required: true },
// 		role: { type: String, required: true },
// 		sub_role: { type: String, required: true },
// 		user_id: { type: String, required: true },
// 		location: { type: String, required: true },
// 		tahun_masuk: { type: Number, required: true },
// 		semester: { type: Number, required: false },
// 		kelas: { type: Number, required: false },
// 	},
// 	{
// 		collection: 'santri',
// 	}
// );

// const DailyScheduleSchema = new mongoose.Schema({
// 	time: { type: String, required: true },
// 	title: { type: String, required: true },
// 	location: { type: String, required: true },
// 	desc: { type: String, required: true },
// });

// const DaysSchema = new mongoose.Schema({
// 	day: { type: String, required: true },
// 	schedules: [DailyScheduleSchema],
// });

// const SchedulesSchema = new mongoose.Schema(
// 	{
// 		location: { type: String, required: true },
// 		days: [DaysSchema],
// 	},
// 	{
// 		collection: 'schedules',
// 	}
// );

// const schedulesModel = mongoose.model('shedules', SchedulesSchema);

// const SchedulesSchema = new mongoose.Schema({
// 	time: { type: String, required: true },
// 	title: { type: String, required: true },
// 	location: { type: String, required: true },
// 	desc: { type: String, required: false },
// });

// const DaysSchema = new mongoose.Schema({
// 	day: { type: String, required: true },
// 	schedules: [SchedulesSchema],
// });

// const PresensionskebunSchema = new mongoose.Schema(
// 	{
// 		location: { type: String, required: true },
// 		days: [DaysSchema],
// 	},
// 	{
// 		collection: 'schedules', // Menentukan nama koleksi secara eksplisit
// 	}
// );

// const KebunPresensionsModel = mongoose.model(
// 	'schedules',
// 	PresensionskebunSchema
// );

// const attendance = new mongoose.Schema(
// 	{
// 		absensi_id: { type: String, required: true },
// 		santri: {
// 			type: mongoose.Schema.Types.ObjectId,
// 			ref: 'santri',
// 			required: true,
// 		},
// 		jadwal: {
// 			type: mongoose.Schema.Types.ObjectId,
// 			ref: 'shedules',
// 			required: true,
// 		},
// 		waktu_absen: { type: Date, default: Date.now },
// 		status_absen: {
// 			type: String,
// 			enum: ['hadir', 'izin', 'sakit', 'alpa'],
// 			required: true,
// 		},
// 		status_verifikasi: {
// 			type: String,
// 			enum: ['diterima', 'ditolak', 'pending'],
// 			default: 'pending',
// 		},
// 		dokumentasi: { type: String, required: true },
// 	},
// 	{
// 		collection: 'attendances',
// 	}
// );

// const attendanceModel = mongoose.model('attendances', attendance);

// const santriModel = mongoose.model('santri', SantriSchema);

// async function run() {
// 	try {
// 		await mongoose.connect(URI);
// await KebunPresensionsModel.create({
//     full_name: "Ahmad Nur Faizi",
//     password: crypto.AES.encrypt(
//         ${"Ahmad Nur Faizi".replace(/\s+/g, "")}/NM:/215720071#2021?pengurus,
//         process.env.BEARER_TOKEN || ""
//     ).toString(),
//     nomor_induk: 215720071,
//     role: "santri",
//     sub_role: "pengurus",
//     user_id: v4(),
//     location: "cipetir",
//     tahun_masuk: 2021,
//     semester: 8,
// }).then((res) => console.log(res));
// await KebunPresensionsModel.updateOne(
// 	{
// 		location: 'cikarag',
// 	},
// 	{
// 		$set: {
// 			location: 'cikarag',
// 			days: [
// 				{
// 					day: 'Senin',
// 					schedules: [
// 						{
// 							time: '06.00 - 07.00',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Belimbing Komputama',
// 							location:
// 								'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 						},
// 						{
// 							time: '15.45 - 16.30',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Jambu',
// 							location:
// 								'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 						},
// 						{
// 							time: '18.30 - 19.30',
// 							title: 'Mengaji',
// 							desc: 'Fiqih dan Implementasi Nahwu pada Kitab Duror Bahiyyah',
// 							location:
// 								'Kebun Jambu (Pondok / Asrama Cikarag)',
// 						},
// 					],
// 				},
// 				{
// 					day: 'Selasa',
// 					schedules: [
// 						{
// 							time: '06.00 - 07.00',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Belimbing Komputama',
// 							location:
// 								'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 						},
// 						{
// 							time: '15.45 - 16.30',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Jambu',
// 							location:
// 								'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 						},
// 						{
// 							time: '18.30 - 19.30',
// 							title: 'Mengaji',
// 							desc: 'Fiqih dan Implementasi Nahwu pada Kitab Duror Bahiyyah',
// 							location:
// 								'Kebun Jambu (Pondok / Asrama Cikarag)',
// 						},
// 					],
// 				},
// 				{
// 					day: 'Rabu',
// 					schedules: [
// 						{
// 							time: '06.00 - 07.00',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Belimbing Komputama',
// 							location:
// 								'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 						},
// 						{
// 							time: '15.45 - 16.30',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Jambu',
// 							location:
// 								'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 						},
// 						{
// 							time: '18.30 - 19.30',
// 							title: 'Mengaji',
// 							desc: 'Fiqih dan Implementasi Nahwu pada Kitab Duror Bahiyyah',
// 							location:
// 								'Kebun Jambu (Pondok / Asrama Cikarag)',
// 						},
// 					],
// 				},
// 				{
// 					day: 'Kamis',
// 					schedules: [
// 						{
// 							time: '06.00 - 07.00',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Belimbing Komputama',
// 							location:
// 								'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 						},
// 						{
// 							time: '15.45 - 16.30',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Jambu',
// 							location:
// 								'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 						},
// 					],
// 				},
// 				{
// 					day: 'Jumat',
// 					schedules: [
// 						{
// 							time: '15.45 - 16.30',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Jambu',
// 							location:
// 								'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 						},
// 						{
// 							time: '18.30 - 19.30',
// 							title: 'Mengaji',
// 							desc: 'Fiqih dan Implementasi Nahwu pada Kitab Duror Bahiyyah',
// 							location:
// 								'Kebun Jambu (Pondok / Asrama Cikarag)',
// 						},
// 					],
// 				},
// 				{
// 					day: 'Sabtu',
// 					schedules: [
// 						{
// 							time: '06.00 - 07.00',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Belimbing Komputama',
// 							location:
// 								'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 						},
// 						{
// 							time: '15.45 - 16.30',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Jambu',
// 							location:
// 								'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 						},
// 						{
// 							time: '18.30 - 19.30',
// 							title: 'Mengaji',
// 							desc: 'Fiqih dan Implementasi Nahwu pada Kitab Duror Bahiyyah',
// 							location:
// 								'Kebun Jambu (Pondok / Asrama Cikarag)',
// 						},
// 					],
// 				},
// 				{
// 					day: 'Minggu',
// 					schedules: [
// 						{
// 							time: '06.00 - 07.00',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Belimbing Komputama',
// 							location:
// 								'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 						},
// 						{
// 							time: '15.45 - 16.30',
// 							title: 'Berkebun',
// 							desc: 'Sanitasi Kebun Jambu',
// 							location:
// 								'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 						},
// 						{
// 							time: '18.30 - 19.30',
// 							title: 'Mengaji',
// 							desc: 'Fiqih dan Implementasi Nahwu pada Kitab Duror Bahiyyah',
// 							location:
// 								'Kebun Jambu (Pondok / Asrama Cikarag)',
// 						},
// 					],
// 				},
// 			],
// 		},
// 	}
// ).then((res) => console.log(res)); 67ab7912b48ef63efc403ecf
// const dokumentasi = fs.readFileSync('./public/logo/auth.png');

// await attendanceModel
// 	.create({
// 		absensi_id: v4(),
// 		santri: new ObjectId('6799a9a76bb885d5c510f8bd'),
// 		jadwal: new ObjectId('679dee0714b11541bdfb58f8'),
// 		waktu_absen: new Date(Date.now()),
// 		status_absen: 'hadir',
// 		status_verifikasi: 'diterima',
// 		dokumentasi,
// 	})
// 	.then((res) => console.log(res));
// const at = await attendanceModel
// .findOne({ absensi_id: '5cbb64e5-8fa7-4765-9679-802cc8052833' })
// .populate('santri')
// .populate('jadwal.days')
// .exec();
//.populate('jadwal')
// 		console.log(at);
// 		console.log(dokumentasi);
// 	} finally {
// 		await mongoose.connection.close();
// 	}
// }
// run();

// const validate = [
//     {
//       location: 'cikarag',
//       semester: 2,
//       nomor_induk: 245720029,
//       full_name: 'Wahyu Hidayat Jamil',
//       sub_role: 'mahasiswa',
//       role: 'santri',
//       tahun_masuk: 2024
//     },
//     {
//         location: 'cikarag',
//         semester: 2,
//         nomor_induk: 245720029,
//         full_name: 'Wahyu Hidayat Jamil',
//         sub_role: 'siswa',
//         role: 'santri',
//         tahun_masuk: 2024
//       }
//   ]
// const operations = validate.map((user) => ({
//     insertOne: {
//         document: user,
//     },
//     filter: {
//         nomor_induk: user.nomor_induk ,sub_role: user.sub_role,
//     },
// }));
// console.log("OP : ", operations);
// const existingUsers =  [
//     {
//       full_name: 'Wahyu Hidayat Jamil',
//       password: 'U2FsdGVkX19ep5TBxupYB0T9vupnDKPukqRr0bwPFedkLBBci2dD6vKRYvhpQSjXFNg64W4idllqcqFm/hoSJQ==',
//       nomor_induk: 245720029,
//       sub_role: 'mahasiswa',
//       role: 'mahasiswa',
//       user_id: '3ecddf2d-66eb-427d-a27f-0003b07d0028',
//       location: 'cikarag',
//       tahun_masuk: '2024',
//       semester: '2',
//       __v: 0
//     }
//   ]
// console.log("EU : ", existingUsers);
// const existingUserIds = new Set(
//     existingUsers.map(
//         (u) => JSON.stringify({ ni: u.nomor_induk, r:u.sub_role })
//     )
// );
// console.log("EUI : ", existingUserIds);
// const filteredOperations = operations.filter(
//     (op) =>
//         !existingUserIds.has(
//             JSON.stringify({
//                 ni: op.filter.nomor_induk,
//                 r: op.filter.sub_role,
//             })
//         )
// );
// console.log("FO : ", filteredOperations);

// const System = {
// 	out: {
// 		println(...args) {
// 			console.log(...args);
// 		},
// 	},
// };

// let Hello_World = '';

// function func_main() {
// 	Hello_World = 'Hello World';
// }

// func_main();
// {
// 	System.out.println(Hello_World);
// }

// const newSchedule = '06.59 - 15.45';

// const schedulles = [
// 	{
// 		time: '06.00 - 07.00',
// 		title: 'Berkebun',
// 		desc: 'Sanitasi Kebun Belimbing Komputama',
// 		location:
// 			'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 	},
// 	{
// 		time: '15.45 - 16.30',
// 		title: 'Berkebun',
// 		desc: 'Sanitasi Kebun Jambu',
// 		location: 'Kebun Jambu (Sekitar Pondok / Asrama Cikarag)',
// 	},
// 	{
// 		time: '18.30 - 19.30',
// 		title: 'Mengaji',
// 		desc: 'Fiqih dan Implementasi Nahwu pada Kitab Duror Bahiyyah',
// 		location: 'Kebun Jambu (Pondok / Asrama Cikarag)',
// 	},
// ];

// function timeToMinutes(time) {
// 	const [hours, minutes] = time.split('.').map(Number);
// 	return hours * 60 + minutes;
// }

// function isOverlapping(newSchedule, schedules) {
// 	const [newStart, newEnd] = newSchedule.split(' - ').map(timeToMinutes);

// 	return schedules.some((schedule) => {
// 		const [start, end] = schedule.time.split(' - ').map(timeToMinutes);
// 		return !(newEnd <= start || newStart >= end);
// 	});
// }

// if (isOverlapping(newSchedule, schedulles)) {
// 	console.log('Jadwal bentrok! Pilih waktu lain.');
// } else {
// 	console.log('Jadwal tersedia, bisa ditambahkan.');
// }
// U2FsdGVkX18Ocyh9rI+j0llLWK/TAtRUSJvm05d1WUIOQg/AttQuZUSut8pWTRRJcP3IOb1mtxrU0vp5jyi6QA==

// console.log(
// 	crypto.AES.decrypt(
// 		'U2FsdGVkX18Ocyh9rI+j0llLWK/TAtRUSJvm05d1WUIOQg/AttQuZUSut8pWTRRJcP3IOb1mtxrU0vp5jyi6QA==',
// 		process.env.BEARER_TOKEN || ''
// 	).toString(crypto.enc.Utf8)
// );

// const DailyScheduleSchema = new mongoose.Schema({
// 	time: { type: String, required: true },
// 	title: { type: String, required: true },
// 	location: { type: String, required: true },
// 	desc: { type: String, required: true },
// });

// const LocationSchema = new mongoose.Schema({
// 	latitude: { type: Number, required: true },
// 	longitude: { type: Number, required: true },
// });

// const AttendanceSchema = new mongoose.Schema(
// 	{
// 		absensi_id: { type: String, required: true },
// 		santri: {
// 			type: mongoose.Schema.Types.ObjectId,
// 			ref: 'santri',
// 			required: true,
// 		},
// 		jadwal: DailyScheduleSchema,
// 		waktu_absen: { type: Date, default: Date.now, required: true },
// 		status_absen: {
// 			type: String,
// 			enum: ['hadir', 'izin', 'sakit', 'alpa'],
// 			required: true,
// 		},
// 		status_verifikasi: {
// 			type: String,
// 			enum: ['Diterima', 'Ditolak', 'Belum dikonfirmasi'],
// 			default: 'Belum dikonfirmasi',
// 			required: true,
// 		},
// 		location: LocationSchema,
// 		dokumentasi: { type: String },
// 		keterangan: { type: String },
// 	},
// 	{
// 		collection: 'attendances',
// 	}
// );

// const attendanceModel =
// 	mongoose.models.attendance ||
// 	mongoose.model('attendance', AttendanceSchema);

// async function getAllData() {
// 	try {
// 		await mongoose.connect(URI);
// 		const timeRange = '06.00 - 15.00';
// 		const startTimeRange = timeRange.split(' - ')[0];
// 		const endTimeRange = timeRange.split(' - ')[1];
// 		const startTime = new Date(
// 			new Date().setHours(
// 				Number(startTimeRange.split('.')[0]),
// 				Number(startTimeRange.split('.')[1])
// 			)
// 		);
// 		const endTime = new Date(
// 			new Date().setHours(
// 				Number(endTimeRange.split('.')[0]),
// 				Number(endTimeRange.split('.')[1])
// 			)
// 		);
// 		console.log(startTime.toString());
// 		console.log(endTime.toString());
// 		const data = await attendanceModel.findOne({
// 			santri: new ObjectId('6799a9a76bb885d5c510f8bd'),
// 			waktu_absen: {
// 				$gte: startTime,
// 				$lt: endTime,
// 			},
// 		});
// 		console.log(data);
// 	} catch (error) {
// 		console.log(error);
// 	} finally {
// 		await mongoose.connection.close();
// 	}
// }

// getAllData();

// function consoleLog(text) {
// 	console.log(text);
// }

// let text = 'ahahhahh';
// consoleLog((text = 'beni'));

// const data = JSON.stringify({ a: 1, b: 2, c: new Date() });
// const parsedData = JSON.parse(data);

// console.log(data);
// console.log(new Date(parsedData.c));
// const date = new Date();
// const dateInJakarta = date.toLocaleString('en-US', {
// 	timeZone: 'Asia/Jakarta',
// });
// console.log(dateInJakarta);
// const newYorkDate = new Date(dateInJakarta);
// console.log(date.getHours());
// console.log(newYorkDate.getHours());
// const DailyScheduleSchema = new mongoose.Schema({
// 	time: { type: String, required: true },
// 	title: { type: String, required: true },
// 	location: { type: String, required: true },
// 	desc: { type: String, required: true },
// });

// const DaysSchema = new mongoose.Schema({
// 	day: { type: String, required: true },
// 	schedules: [DailyScheduleSchema],
// });

// export const SchedulesSchema = new mongoose.Schema(
// 	{
// 		location: { type: String, required: true },
// 		days: [DaysSchema],
// 	},
// 	{
// 		collection: 'schedules',
// 	}
// );

// const LocationSchema = new mongoose.Schema({
// 	latitude: { type: Number, required: true },
// 	longitude: { type: Number, required: true },
// });

// export const AttendanceSchema = new mongoose.Schema(
// 	{
// 		absensi_id: { type: String, required: true },
// 		santri: {
// 			type: mongoose.Schema.Types.ObjectId,
// 			ref: 'santri',
// 			required: true,
// 		},
// 		jadwal: DailyScheduleSchema,
// 		waktu_absen: { type: Date, default: Date.now, required: true },
// 		status_absen: {
// 			type: String,
// 			enum: ['hadir', 'izin', 'sakit', 'alpa'],
// 			required: true,
// 		},
// 		status_verifikasi: {
// 			type: String,
// 			enum: ['Diterima', 'Ditolak', 'Belum dikonfirmasi'],
// 			default: 'Belum dikonfirmasi',
// 			required: true,
// 		},
// 		location: LocationSchema,
// 		dokumentasi: { type: String },
// 		keterangan: { type: String },
// 	},
// 	{
// 		collection: 'attendances',
// 	}
// );

// const Schedules = mongoose.model('schedules', SchedulesSchema);
// const Attendance = mongoose.model('attendances', AttendanceSchema);

// async function getDailyScheduleForDay(dayValue) {
// 	try {
// 		await mongoose.connect(URI);

// 		// await Attendance.create({
// 		// 	absensi_id: v4(),
// 		// 	santri: new ObjectId('6799a9a76bb885d5c510f8be'),
// 		// 	jadwal: {
// 		// 		time: '06.00 - 15.44',
// 		// 		title: 'Senin',
// 		// 		location:
// 		// 			'Kebun Belimbing Komputama (Sekitar Gedung STMIK Komputama Majenang)',
// 		// 		desc: 'Sanitasi Kebun Belimbing Komputama',
// 		// 		_id: new ObjectId('67a9ac570a6ab6ee76c3a09b'),
// 		// 	},
// 		// 	waktu_absen: new Date(
// 		// 		new Date('2025-03-03T03:11:39.396+00:00').setDate(-4)
// 		// 	),
// 		// 	status_absen: 'izin',
// 		// 	status_verifikasi: 'Belum dikonfirmasi',
// 		// 	keterangan: 'izin lah intinya',
// 		// 	location: {
// 		// 		latitude: -7.325,
// 		// 		longitude: 108.969,
// 		// 	},
// 		// });

// 		// return;

// 		const result = await Schedules.aggregate([
// 			{ $match: { location: 'cikarag' } },
// 			{ $limit: 1 },
// 			{
// 				$project: {
// 					location: 1,
// 					days: {
// 						$filter: {
// 							input: '$days',
// 							as: 'dayObj',
// 							cond: { $eq: ['$$dayObj.day', dayValue] },
// 						},
// 					},
// 				},
// 			},
// 			{ $unwind: '$days' },
// 			{ $unwind: '$days.schedules' },
// 			{ $addFields: { dailySchedule: '$days.schedules' } },

// 			{
// 				$addFields: {
// 					startTime: {
// 						$toDate: {
// 							$dateFromString: {
// 								dateString: {
// 									$concat: [
// 										{
// 											$dateToString: {
// 												format: '%Y-%m-%d',
// 												date: '$$NOW',
// 											},
// 										},
// 										'T',
// 										{
// 											$replaceAll: {
// 												input: {
// 													$arrayElemAt: [
// 														{
// 															$split: [
// 																'$days.schedules.time',
// 																' - ',
// 															],
// 														},
// 														0,
// 													],
// 												},
// 												find: '.',
// 												replacement: ':',
// 											},
// 										},
// 										':00.000',
// 									],
// 								},
// 								timezone: 'Asia/Jakarta',
// 							},
// 						},
// 					},
// 					endTime: {
// 						$toDate: {
// 							$dateFromString: {
// 								dateString: {
// 									$concat: [
// 										{
// 											$dateToString: {
// 												format: '%Y-%m-%d',
// 												date: '$$NOW',
// 											},
// 										},
// 										'T',
// 										{
// 											$replaceAll: {
// 												input: {
// 													$arrayElemAt: [
// 														{
// 															$split: [
// 																'$days.schedules.time',
// 																' - ',
// 															],
// 														},
// 														1,
// 													],
// 												},
// 												find: '.',
// 												replacement: ':',
// 											},
// 										},
// 										':00.000',
// 									],
// 								},
// 								timezone: 'Asia/Jakarta',
// 							},
// 						},
// 					},
// 				},
// 			},
// 			{
// 				$lookup: {
// 					from: 'attendances',
// 					let: {
// 						scheduleId: '$dailySchedule._id',
// 						scheduleTime: '$dailySchedule.time',
// 						scheduleStartTime: '$startTime',
// 						scheduleEndTime: '$endTime',
// 					},
// 					pipeline: [
// 						{
// 							$match: {
// 								santri: new ObjectId(
// 									'6799a9a76bb885d5c510f8bd'
// 								),
// 								$expr: {
// 									$and: [
// 										{
// 											$eq: [
// 												'$jadwal._id',
// 												'$$scheduleId',
// 											],
// 										},
// 										{
// 											$eq: [
// 												'$jadwal.time',
// 												'$$scheduleTime',
// 											],
// 										},

// 										// {
// 										// 	$gte: [
// 										// 		'$waktu_absen',
// 										// 		'$$scheduleStartTime',
// 										// 	],
// 										// },
// 										// {
// 										// 	$lt: [
// 										// 		'$waktu_absen',
// 										// 		'$$scheduleEndTime',
// 										// 	],
// 										// },
// 									],
// 								},
// 							},
// 						},
// 					],
// 					as: 'attendanceData',
// 				},
// 			},

// 			{
// 				$project: {
// 					location: 1,
// 					day: '$days.day',
// 					schedule: '$dailySchedule',
// 					attendanceData: 1,
// 				},
// 			},
// 		]);

// 		console.log('Hasil aggregate:', JSON.stringify(result, null, 4));
// 		return result;
// 	} catch (error) {
// 		console.error('Terjadi error:', error);
// 	} finally {
// 		await mongoose.connection.close();
// 	}
// }

// getDailyScheduleForDay('Senin');

// const FaceDatasetsSchema = new mongoose.Schema(
// 	{
// 		nomor_induk: {
// 			type: Number,
// 			required: true,
// 		},
// 		full_name: {
// 			type: String,
// 			required: true,
// 		},
// 		face_image: {
// 			type: String,
// 			required: true,
// 		},
// 	},
// 	{
// 		collection: 'faces_datasets',
// 	}
// );

// const FacesDatasets = mongoose.model('faces_datasets', FaceDatasetsSchema);

// function convertImageToBase64(imagePath) {
// 	const imageBuffer = fs.readFileSync(imagePath);
// 	const base64Data = imageBuffer.toString('base64');

// 	const ext = path.extname(imagePath).toLowerCase();
// 	let mimeType;
// 	switch (ext) {
// 		case '.jpg':
// 		case '.jpeg':
// 			mimeType = 'image/jpeg';
// 			break;
// 		case '.png':
// 			mimeType = 'image/png';
// 			break;
// 		default:
// 			mimeType = 'application/octet-stream';
// 	}

// 	return `data:${mimeType};base64,${base64Data}`;
// }

// let data = [
// 	{
// 		full_name: 'Arju Kafi Janani',
// 		nomor_induk: 245720008,
// 		face_image: './__dummyFace/04.jpeg',
// 	},
// 	{
// 		full_name: 'Arju Kafi Janani',
// 		nomor_induk: 245720008,
// 		face_image: './__dummyFace/05.jpeg',
// 	},
// ];

// for (const item of data) {
// 	item.face_image = convertImageToBase64(item.face_image);
// }

// console.log(data);

// async function run() {
// 	try {
// 		await mongoose.connect(URI);
// 		await FacesDatasets.insertMany(data);
// 		const list_faces = await FacesDatasets.find();
// 		console.log(list_faces);
// 	} catch (error) {
// 		console.error('Error connecting to MongoDB:', error);
// 	} finally {
// 		await mongoose.connection.close();
// 	}
// }

// run();
//
// const dateString = '26/04/2025 07:59';
// const [day, month, year, hour, minute] = dateString.split(/[\/\s:]/);

// // Membuat objek Date dengan format yang benar
// const date = new Date(Date.UTC(year, month - 1, day, hour, minute));
// const date2 = new Date('2025-04-26T03:52:22.502+00:00');
// console.log(date);
// console.log(date2.toDateString());

console.log(
	crypto.AES.decrypt(
		'U2FsdGVkX18nw9q5QsyY+/sIxbdZZjLwhbUCtwCFOUxtVso9VGFAn3duQ9vOwPvj',
		process.env.BEARER_TOKEN || ''
	).toString(crypto.enc.Utf8)
);

const dateUTC = new Date('2025-07-28T23:01:00.000+00:00');

const options = {
	timeZone: 'Asia/Jakarta',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
};

const formatter = new Intl.DateTimeFormat('en-CA', options); // en-CA agar hasilnya YYYY-MM-DD
const jakartaDate = formatter.format(dateUTC);

console.log(jakartaDate);
