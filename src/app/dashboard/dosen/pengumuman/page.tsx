'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const PengumumanPage = dynamic(
	() => import('@/components/pages/Pengumuman/pengumuman'),
	{
		ssr: false,
	}
);
export default function Pengumuman() {
	return <PengumumanPage />;
}
