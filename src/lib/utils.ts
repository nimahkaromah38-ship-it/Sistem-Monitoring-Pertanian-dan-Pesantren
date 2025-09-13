import { clsx, type ClassValue } from 'clsx';
import { list } from 'postcss';
import { start } from 'repl';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export interface AttendanceChartData extends Record<string, any> {
	label?: string;
	note?: string;
	type?: 'absen' | 'hadir' | 'izin';
	date?: string;
}

export type AggregatedData = {
	date: string;
	absen: number;
	hadir: number;
	izin: number;
}[];

export function mapMongoDocsToChartData(docs: any[]): AttendanceChartData[] {
	return docs.map((doc) => ({
		label: doc.santri?.toString() || '',
		note: doc.status_verifikasi || '',
		type: doc.status_absen,
		date: new Date(doc.waktu_absen).toISOString().split('T')[0],
	}));
}

export const filters = ['1 Minggu', '1 Bulan', 'Semua'] as const;

function startDayBetween(
	startDate: string | Date,
	endDate: string | Date
): number {
	const start = new Date(startDate);
	const end = new Date(endDate);

	const utcStart = Date.UTC(
		start.getUTCFullYear(),
		start.getUTCMonth(),
		start.getUTCDate()
	);
	const utcEnd = Date.UTC(
		end.getUTCFullYear(),
		end.getUTCMonth(),
		end.getUTCDate()
	);

	const msPerDay = 1000 * 60 * 60 * 24;
	const diffMs = utcEnd - utcStart;

	return Math.floor(diffMs / msPerDay);
}

export function filterData(
	data: AttendanceChartData[],
	filter: (typeof filters)[number],
	startday: string,
	usersCount: number,
	dataSantri: any
): AttendanceChartData[] {
	const now = new Date();
	let startDate: Date;
	let days = 0;

	switch (filter) {
		case '1 Minggu':
			startDate = new Date(now);
			startDate.setDate(now.getDate() - 7);
			days = 7;
			break;
		case '1 Bulan':
			startDate = new Date(now);
			startDate.setMonth(now.getMonth() - 1);
			days = 30;
			break;
		case 'Semua':
			days = startDayBetween(startday, now);
			startDate = new Date(now);
			startDate.setDate(now.getDate() - days);
			break;
		default:
			days = startDayBetween(startday, now);
			startDate = new Date();
			startDate.setDate(now.getDate() - days);
			break;
	}

	const newData = [];
	for (const item of data) {
		const dateUTC = new Date(item.waktu_absen);
		const options: Intl.DateTimeFormatOptions = {
			timeZone: 'Asia/Jakarta',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		};

		const formatter = new Intl.DateTimeFormat('en-CA', options);
		const formatDate = formatter.format(dateUTC);

		if (formatDate >= startDate.toISOString().split('T')[0]) {
			newData.push(item);
		}
	}

	return newData.sort(
		(a, b) =>
			new Date(a?.waktu_absen as string).getTime() -
			new Date(b?.waktu_absen as string).getTime()
	);
}

export function aggregateData(data: AttendanceChartData[]): AggregatedData {
	const result: Record<
		string,
		{ absen: number; hadir: number; izin: number }
	> = {};

	data.forEach((item) => {
		const dateUTC = new Date(item.waktu_absen);
		const options: Intl.DateTimeFormatOptions = {
			timeZone: 'Asia/Jakarta',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		};

		const formatter = new Intl.DateTimeFormat('en-CA', options);
		const date = formatter.format(dateUTC);

		if (!result[date]) {
			result[date] = { absen: 0, hadir: 0, izin: 0 };
		}
		result[date][item.status_absen as 'hadir' | 'izin' | 'absen']++;
	});

	return Object.entries(result).map(([date, counts]) => ({
		date,
		absen: counts.absen,
		hadir: counts.hadir,
		izin: counts.izin,
	}));
}
