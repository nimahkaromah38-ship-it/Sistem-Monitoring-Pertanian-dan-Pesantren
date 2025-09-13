'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const SetelanPage = dynamic(
	() => import('@/components/pages/Setelan/setelan'),
	{
		ssr: false,
	}
);
export default function Pengumuman() {
	return <SetelanPage />;
}
