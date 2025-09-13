'use client';

import { DailySchedule } from '@/types';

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

const formatTanggal = (tanggal: Date): string => {
	const hari = [
		'Minggu',
		'Senin',
		'Selasa',
		'Rabu',
		'Kamis',
		'Jumat',
		'Sabtu',
	];
	const bulan = [
		'januari',
		'februari',
		'maret',
		'april',
		'mei',
		'juni',
		'juli',
		'agustus',
		'september',
		'oktober',
		'november',
		'desember',
	];
	return `${hari[tanggal.getDay()]}, ${tanggal.getDate()} ${
		bulan[tanggal.getMonth()]
	} ${tanggal.getFullYear()}, ${tanggal
		.getHours()
		.toString()
		.padStart(2, '0')}:${tanggal.getMinutes().toString().padStart(2, '0')}`;
};

const formatDate = (isDate: string): string => {
	const date: Date = new Date(Number(isDate));

	return `${String(date.getDate()).padStart(2, '0')}/${String(
		date.getMonth() + 1
	).padStart(2, '0')}/${date.getFullYear()} ${String(
		date.getHours()
	).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export { formatDate, timeToMinutes, isOverlapping, formatTanggal };
