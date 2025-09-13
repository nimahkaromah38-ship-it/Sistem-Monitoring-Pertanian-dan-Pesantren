'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const LaporanPage = dynamic(
	() => import('@/components/pages/Laporan/laporan_santri'),
	{
		ssr: false,
	}
);
export default function Laporan() {
	return <LaporanPage />;
}
