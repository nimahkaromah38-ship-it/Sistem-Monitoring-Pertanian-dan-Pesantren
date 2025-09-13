'use client';

import dynamic from 'next/dynamic';

const AttendanceInfo = dynamic(
	() => import('@/components/pages/Modals/attendanceInfo'),
	{ ssr: false }
);

export default function Modal() {
	return <AttendanceInfo />;
}
