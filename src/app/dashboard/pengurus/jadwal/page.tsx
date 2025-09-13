'use client';

import dynamic from 'next/dynamic';

const SchedulePage = dynamic(
	() => import('@/components/pages/Schedule/schedule'),
	{
		ssr: false,
	}
);

export default function Jadwal() {
	return <SchedulePage />;
}
