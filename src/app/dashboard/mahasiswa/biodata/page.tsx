'use client';

import dynamic from 'next/dynamic';

const BiodataPage = dynamic(
	() => import('@/components/pages/Biodata/biodata'),
	{
		ssr: false,
	}
);

export default function AbsensiSantri() {
	return <BiodataPage />;
}
