import { create } from 'zustand';
import {
	type MapSwiperCurrent,
	type ListUserByLoc,
	type User,
	type ModalState,
	type SantriDetailState,
	type Santri,
	type DayPositionState,
	type ScheduleInfo,
	type ScheduleInfoState,
	type AttendanceInfoState,
	type Attendance,
	type NotificationsTypestate,
	type BiodataState2,
	type Biodata,
	type IzinSantri,
	type IzinInfoState,
	type Pengajuan,
	type Penjualan,
	type Pengumuman,
	type PengajuanInfoState,
	type PenjualanInfoState,
	type PengumumanInfoState,
} from '@/types';

export const useManageSwiperCurrent = create<MapSwiperCurrent>((set) => ({
	swiperCurrent: 0,
	setSwiperCurrent: (swiperCurrent: number) => set({ swiperCurrent }),
}));

export const useManageUsersByLoc = create<ListUserByLoc>((set) => ({
	users: null,
	setUsers: (users: User[]) => set({ users }),
}));

export const useModalState = create<ModalState>((set) => ({
	isOpen: false,
	setIsOpen: (isOpen: boolean) => set({ isOpen }),
}));

export const useUserDetailState = create<SantriDetailState>((set) => ({
	santri: null,
	setSantri: (santri: any) => set({ santri: santri }),

	setFullName: (full_name: string) =>
		set((state) => {
			if (!state.santri) return state;
			return { santri: { ...state.santri, full_name } as Santri };
		}),
	setRole: (sub_role: string) =>
		set((state) => {
			if (!state.santri) return state;
			return { santri: { ...state.santri, sub_role } as Santri };
		}),
	setNomorInduk: (nomor_induk: number) =>
		set((state) => {
			if (!state.santri) return state;
			return { santri: { ...state.santri, nomor_induk } as Santri };
		}),
	setLocation: (full_name: string) =>
		set((state) => {
			if (!state.santri) return state;
			return { santri: { ...state.santri, full_name } as Santri };
		}),
	setSemester: (semester: number) =>
		set((state) => {
			if (!state.santri) return state;
			return { santri: { ...state.santri, semester } as Santri };
		}),
	setKelas: (kelas: number) =>
		set((state) => {
			if (!state.santri) return state;
			return { santri: { ...state.santri, kelas } as Santri };
		}),
	setTahunMasuk: (tahun_masuk: number) =>
		set((state) => {
			if (!state.santri) return state;
			return { santri: { ...state.santri, tahun_masuk } as Santri };
		}),
}));

export const useDayPositionState = create<DayPositionState>((set) => ({
	isDay: null,
	setIsDay: (isDay: string) => set({ isDay }),
}));

export const useScheduleInfoState = create<ScheduleInfoState>((set) => ({
	scheduleInfo: null,
	setScheduleInfo: (scheduleInfo: ScheduleInfo | null) =>
		set({ scheduleInfo }),
	setJudulKegiatan: (judul_kegiatan: string) =>
		set((state) => {
			if (!state.scheduleInfo) return state;
			return { scheduleInfo: { ...state.scheduleInfo, judul_kegiatan } };
		}),
	setLokasiKegiatan: (lokasi_kegiatan: string) =>
		set((state) => {
			if (!state.scheduleInfo) return state;
			return { scheduleInfo: { ...state.scheduleInfo, lokasi_kegiatan } };
		}),
	setDeskripsiKegiatan: (deskripsi_kegiatan: string) =>
		set((state) => {
			if (!state.scheduleInfo) return state;
			return {
				scheduleInfo: { ...state.scheduleInfo, deskripsi_kegiatan },
			};
		}),
}));

export const useAttendanceInfoState = create<AttendanceInfoState>((set) => ({
	attendanceInfo: null,
	setAttendanceInfo: (attendanceInfo: Attendance | null) =>
		set({ attendanceInfo }),
}));

export const useNotificationsState = create<NotificationsTypestate>((set) => ({
	notificationsInfo: null,
	setNotificationsInfo: (notificationsInfo: any) =>
		set({ notificationsInfo }),
}));

export const useBiodatastate = create<BiodataState2>((set) => ({
	biodata: null,
	setBiodata: (biodata: Biodata | null) => set({ biodata }),
}));

export const useHMState = create<{ hm: any; setHM: (hm: any) => void }>(
	(set) => ({
		hm: null,
		setHM: (hm: any) => set({ hm }),
	})
);

export const useIzinInfoState = create<IzinInfoState>((set) => ({
	izinInfo: null,
	setIzinInfo: (izin: IzinSantri | null) => set({ izinInfo: izin }),
}));

export const usePengajuanInfoState = create<PengajuanInfoState>((set) => ({
	pengajuanInfo: null,
	setPengajuanInfo: (pengajuan: Pengajuan | null) =>
		set({ pengajuanInfo: pengajuan }),
}));

export const usePenjualanInfoState = create<PenjualanInfoState>((set) => ({
	penjualanInfo: null,
	setPenjualanInfo: (penjualan: Penjualan | null) =>
		set({ penjualanInfo: penjualan }),
}));

export const usePengumumanInfoState = create<PengumumanInfoState>((set) => ({
	pengumumanInfo: null,
	setPengumumanInfo: (pengumuman: Pengumuman | null) =>
		set({ pengumumanInfo: pengumuman }),
}));
