'use client';

// import dynamic from 'next/dynamic';

// const ModalPengajuan = dynamic(
// 	() => import('@/components/pages/Modals/pengajuanForm'),
// 	{}
// );

import ModalPengajuan from '@/components/pages/Modals/pengajuanForm';

export default function PengajuanForm() {
	return <ModalPengajuan />;
}
