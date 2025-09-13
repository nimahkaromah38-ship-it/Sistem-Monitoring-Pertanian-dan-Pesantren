'use client';

import { useRouter } from 'next/navigation';
import {
	useAttendanceInfoState,
	useBiodatastate,
	useIzinInfoState,
	useModalState,
	useNotificationsState,
	usePengajuanInfoState,
	usePenjualanInfoState,
	usePengumumanInfoState,
} from '@/lib/zustand';
import * as React from 'react';
import { Attendance, Santri } from '@/types';
import FormModalAnimate from '@/components/framer/FormModal';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import AttendanceInfo from './attendanceInfo';
import BiodataSantri from './biodataVerification';
import IzinInfo from './izinInfo';
import PengajuanInfo from './pengajuanInfo';
import PenjualanInfo from './penjualanInfo';
import PengumumanInfo from './pengumumanInfo';
import { useSession } from 'next-auth/react';

export default function Modalnotifications() {
	const router = useRouter();
	const { data: session } = useSession();
	const { attendanceInfo, setAttendanceInfo } = useAttendanceInfoState();
	const { biodata, setBiodata } = useBiodatastate();
	const { notificationsInfo } = useNotificationsState();
	const { pengajuanInfo, setPengajuanInfo } = usePengajuanInfoState();
	const { penjualanInfo, setPenjualanInfo } = usePenjualanInfoState();
	const { pengumumanInfo, setPengumumanInfo } = usePengumumanInfoState();
	const { izinInfo, setIzinInfo } = useIzinInfoState();
	const { type = 'absensi' } = (notificationsInfo as any) || {};
	const sub_role = (session?.user as Santri)?.sub_role;
	const { isOpen, setIsOpen } = useModalState();

	switch (type) {
		case 'absensi':
			{
				if (attendanceInfo) return <AttendanceInfo />;
				else {
					setIsOpen(false);
					router.push(`/dashboard/${sub_role}/notifikasi`);
					return null;
				}
			}
			break;
		case 'izin':
			{
				if (izinInfo) return <IzinInfo />;
				else {
					setIsOpen(false);
					router.push(`/dashboard/${sub_role}/notifikasi`);
					return null;
				}
			}
			break;
		case 'biodata':
			{
				{
					if (biodata) return <BiodataSantri />;
					else {
						setIsOpen(false);
						router.push(`/dashboard/${sub_role}/notifikasi`);
						return null;
					}
				}
			}
			break;
		case 'pengajuan':
			{
				if (pengajuanInfo) return <PengajuanInfo />;
				else {
					setIsOpen(false);
					router.push(`/dashboard/${sub_role}/notifikasi`);
					return null;
				}
			}
			break;
		case 'laporan_penjualan':
			{
				if (penjualanInfo) return <PenjualanInfo />;
				else {
					setIsOpen(false);
					router.push(`/dashboard/${sub_role}/notifikasi`);
					return null;
				}
			}
			break;
		case 'pengumuman':
			{
				if (pengumumanInfo) return <PengumumanInfo />;
				else {
					setIsOpen(false);
					router.push(`/dashboard/${sub_role}/notifikasi`);
					return null;
				}
			}
			break;

		case 'agenda': {
			setIsOpen(false);
			return null;
		}
		default:
			setIsOpen(false);
			router.push(`/dashboard/${sub_role}/notifikasi`);
			return null;
			break;
	}
}
