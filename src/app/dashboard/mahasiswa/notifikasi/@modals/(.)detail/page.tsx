'use client';

import dynamic from 'next/dynamic';

const Modalnotifications = dynamic(
	() => import('@/components/pages/Modals/notifications'),
	{ ssr: false }
);

export default function Detail() {
	return <Modalnotifications />;
}
