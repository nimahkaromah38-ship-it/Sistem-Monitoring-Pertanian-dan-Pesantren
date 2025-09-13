'use client';

import dynamic from 'next/dynamic';

const ModalIzinInfo = dynamic(
	() => import('@/components/pages/Modals/izinInfo'),
	{ ssr: false }
);

export default function Detail() {
	return <ModalIzinInfo />;
}
