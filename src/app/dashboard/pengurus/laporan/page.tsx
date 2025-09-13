'use client';

import React from 'react';
// import dynamic from 'next/dynamic';

// const LaporanPage = dynamic(
// 	() => import('@/components/pages/Laporan/laporan'),
// 	{
// 		// ssr: false,
// 	}
// );

import LaporanPage from '@/components/pages/Laporan/laporan';
export default function Laporan() {
	return <LaporanPage />;
}
