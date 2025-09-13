'use client';

// import dynamic from 'next/dynamic';

// const ModalDetailPengajuan = dynamic(
// 	() => import('@/components/pages/Modals/pengajuanInfo'),
// 	{}
// );

import ModalDetailPengajuan from '@/components/pages/Modals/pengajuanInfo';

export default function PengajuanInfo() {
	return <ModalDetailPengajuan />;
}
