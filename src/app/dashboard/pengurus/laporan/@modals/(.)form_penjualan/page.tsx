'use client';

// import dynamic from 'next/dynamic';

// const ModalPenjualan = dynamic(
// 	() => import('@/components/pages/Modals/pengajuanForm'),
// 	{}
// );

import ModalPenjualan from '@/components/pages/Modals/penjualanForm';

export default function PengajuanForm() {
	return <ModalPenjualan />;
}
