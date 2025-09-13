'use client';

import BiodataPage from '@/components/pages/Biodata/biodata';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import {
	useAttendanceInfoState,
	useBiodatastate,
	useModalState,
	useNotificationsState,
	useIzinInfoState,
	usePengajuanInfoState,
	usePenjualanInfoState,
	usePengumumanInfoState,
} from '@/lib/zustand';
import { Admin, Notifications, Santri } from '@/types';
import {
	ArrowUpDown,
	Bell,
	ChevronDown,
	ChevronRight,
	Dot,
	FileSpreadsheet,
	Hand,
	Handshake,
	IdCard,
	Newspaper,
	RefreshCcw,
	Search,
	UserPen,
} from 'lucide-react';
import { set } from 'mongoose';
import { useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import * as React from 'react';
import Loading from '@/components/loading';

export default function AbsensiSantri() {
	const { isOpen, setIsOpen } = useModalState();
	const { data: session } = useSession();
	const router = useRouter();
	const [position, setPosition] = React.useState('terbaru');
	const [notifications, setNotifications] = React.useState<
		Notifications[] | null
	>(null);
	const sub_role = (session?.user as Santri)?.sub_role;
	const { setNotificationsInfo } = useNotificationsState();
	const { attendanceInfo, setAttendanceInfo } = useAttendanceInfoState();
	const [err, setErr] = React.useState<boolean>(false);
	const [load, setLoad] = React.useState<number | null>(null);
	const { biodata, setBiodata } = useBiodatastate();
	const { izinInfo, setIzinInfo } = useIzinInfoState();
	const { pengajuanInfo, setPengajuanInfo } = usePengajuanInfoState();
	const { penjualanInfo, setPenjualanInfo } = usePenjualanInfoState();
	const { pengumumanInfo, setPengumumanInfo } = usePengumumanInfoState();
	const [refresh, setRefresh] = React.useState<boolean>(false);
	const path = usePathname();

	const fetchAttendanceinfo = async (coll_id: string) => {
		try {
			const response: Response = await fetch(
				`/api/attendance/get/object_id`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						coll_id,
					}),
				}
			);
			if (response.ok) {
				const data = await response.json();
				setAttendanceInfo(data.data);
			}
		} catch (error) {
			setAttendanceInfo(null);
		}
	};

	const fetchBiodatainfo = async (id: string) => {
		try {
			const response: Response = await fetch(`/api/biodata/get_info`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					id,
				}),
			});
			if (response.ok) {
				const data = await response.json();
				setBiodata(data.data);
			}
		} catch (error) {
			setBiodata(null);
		}
	};

	const fetchIzinInfo = async (id: string) => {
		try {
			const response: Response = await fetch(`/api/izin/get_info`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					id,
				}),
			});
			if (response.ok) {
				const data = await response.json();
				setIzinInfo(data.data);
			}
		} catch (error) {
			setIzinInfo(null);
		}
	};

	const fetchPengumumanInfo = async (id: string) => {
		try {
			const response: Response = await fetch(`/api/pengumuman/get_info`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					id,
				}),
			});
			if (response.ok) {
				const data = await response.json();
				setPengumumanInfo(data.data);
			}
		} catch (error) {
			setPengumumanInfo(null);
		}
	};

	const fetchLaporanInfo = async (
		id: string,
		type: 'pengajuan' | 'penjualan'
	) => {
		try {
			const response: Response = await fetch(`/api/laporan/get_info`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					id,
					type,
				}),
			});
			if (response.ok) {
				if (type === 'pengajuan') {
					const data = await response.json();
					setPengajuanInfo(data.data);
				} else {
					const data = await response.json();
					setPenjualanInfo(data.data);
				}
			}
		} catch (error) {
			setPenjualanInfo(null);
		}
	};

	const handleDetailNotification = (
		e: React.MouseEvent<HTMLButtonElement>,
		notification: Notifications,
		index: number
	) => {
		e.preventDefault();
		setLoad(index);
		setNotificationsInfo({
			_id: notification._id as string,
			type: notification.type,
			coll_id: notification.coll_id as unknown as string,
		});
		switch (notification.type) {
			case 'absensi':
				fetchAttendanceinfo(
					notification.coll_id as unknown as string
				).then(() => {
					setLoad(null);
					setIsOpen(true);
					router.push(`/dashboard/${sub_role}/notifikasi/detail`);
				});
				break;
			case 'biodata':
				fetchBiodatainfo(
					notification.from_id as unknown as string
				).then(() => {
					setLoad(null);
					setIsOpen(true);
					router.push(`/dashboard/${sub_role}/notifikasi/detail`);
				});
				break;
			case 'izin':
				fetchIzinInfo(notification.coll_id as unknown as string).then(
					() => {
						setLoad(null);
						setIsOpen(true);
						router.push(`/dashboard/${sub_role}/notifikasi/detail`);
					}
				);
				break;
			case 'pengajuan':
				fetchLaporanInfo(
					notification.coll_id as unknown as string,
					'pengajuan'
				).then(() => {
					setLoad(null);
					setIsOpen(true);
					router.push(`/dashboard/${sub_role}/notifikasi/detail`);
				});

				break;
			case 'laporan_penjualan':
				fetchLaporanInfo(
					notification.coll_id as unknown as string,
					'penjualan'
				).then(() => {
					setLoad(null);
					setIsOpen(true);
					router.push(`/dashboard/${sub_role}/notifikasi/detail`);
				});
				break;
			case 'pengumuman':
				{
					fetchPengumumanInfo(
						notification.coll_id as unknown as string
					).then(() => {
						setLoad(null);
						setIsOpen(true);
						router.push(`/dashboard/${sub_role}/notifikasi/detail`);
					});
				}
				break;
			default:
				break;
		}
		setLoad(null);
	};

	const fetchNotifications = React.useCallback(async () => {
		try {
			let to;
			switch (session?.user?.role) {
				case 'santri':
					to = (session?.user as Santri)?.role;
					if (session?.user?.sub_role === 'pengurus')
						to = ['pengurus', 'santri'];
					break;
				case 'admin':
					to = (session?.user as Admin)?.sub_role;
					break;
			}
			if (to) {
				const res = await fetch('/api/tools/notifications/get', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						to,
					}),
					next: { cache: 'no-store' },
				} as RequestInit);
				if (res.ok) {
					const data = await res.json();
					console.log(data);
					setNotifications(data.data.reverse());
				}
			}
		} catch (e) {
			console.error(e);
		}
	}, [setNotifications, session]);

	const handleRefresh = () => {
		setRefresh(true);
		fetchNotifications().then(() => setRefresh(false));
	};

	React.useEffect(() => {
		fetchNotifications();
	}, [fetchNotifications, path]);

	return (
		<div
			className={`py-3.5 flex flex-col w-full flex-grow ${
				isOpen ? 'max-h-screen overflow-y-hidden' : ''
			}`}
		>
			<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
				<Bell width={20} height={20} className="text-[#0095b2]" />{' '}
				Notifikasi
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Data Absensi Santri akan muncul dibawah jika ada agenda yang
				akan dilaksanakan di lokasi ini. Anda dapat memverifikasi
				absensi dari para Santri
			</p>
			<div className="w-full pt-1 pb-4 flex flex-col lg:flex-row justify-between mt-4 items-start lg:items-center">
				<div className="w-full lg:w-fit flex items-center justify-between gap-2 lg:gap-4">
					<div className="text-start text-sm font-bold text-zinc-800 flex items-center gap-2">
						<div className="flex items-center gap-2">
							<div className="flex items-center gap-2">
								Total Notifikasi
							</div>
						</div>
						<Dot className="text-zinc-500" />
						<div className="flex items-center gap-1 text-[#0095b2]">
							{notifications ? (
								notifications?.length
							) : (
								<Skeleton className="mt-1 w-[18px] h-[9px] rounded-full" />
							)}
						</div>
					</div>
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									disabled={refresh}
									onClick={handleRefresh}
									className="border border-zinc-300 hover:bg-zinc-200 bg-zinc-50 text-zinc-500 w-fit h-fit p-2 flex items-center justify-center"
								>
									<RefreshCcw
										width={30}
										height={30}
										className={`text-zinc-500 ${
											refresh && ' animate-spin'
										}`}
									/>
								</Button>
							</TooltipTrigger>
							<TooltipContent>
								<p>Refresh Notifikasi</p>
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				</div>
				{/* <div className="mt-2 lg:mt-0 flex gap-2 w-full justify-center lg:w-fit">
					<div className="w-full lg:w-fit flex flex-col-reverse sm:flex-row gap-2 items-center">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2 w-full sm:w-fit"
									// disabled={
									//     !is_users.current ||
									//     is_users.current.length === 0
									// }
								>
									<ArrowUpDown /> Kelompokkan / Urutkan
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-56 text-zinc-600">
								<DropdownMenuRadioGroup
									value={position}
									onValueChange={setPosition}
								>
									<DropdownMenuRadioItem value="terbaru">
										Terbaru
									</DropdownMenuRadioItem>
									<DropdownMenuRadioItem value="biodata">
										Biodata
									</DropdownMenuRadioItem>
									<DropdownMenuRadioItem value="absensi">
										Absensi
									</DropdownMenuRadioItem>
									<DropdownMenuRadioItem value="agenda">
										Agenda
									</DropdownMenuRadioItem>
								</DropdownMenuRadioGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div> */}
			</div>
			<div className="w-full flex flex-col gap-2 mt-3">
				{!notifications ? (
					Array(5)
						.fill(0)
						.map((_, index: number) => (
							<div
								key={index}
								className="w-full bg-zinc-100 px-5 py-3 rounded-md flex gap-4 hover:bg-zinc-200 group"
							>
								<Skeleton className="w-[30px] h-[30px] rounded-full" />
								<div className="flex flex-col justify-center flex-grow">
									<Skeleton className="w-[60px] h-[13px] rounded-full" />
									<Skeleton className="w-[60px] h-[9px] rounded-full mt-1" />
								</div>
								<div className="flex gap-3 items-center">
									<Skeleton className="w-[60px] h-[15px] rounded-full hidden md:flex" />
									<Skeleton className="w-[15px] h-[15px] rounded-full" />
								</div>
							</div>
						))
				) : notifications.length !== 0 ? (
					notifications.map((notification, i) => (
						<div
							key={i}
							className="w-full bg-zinc-100 px-5 py-3 rounded-md flex gap-4 hover:bg-zinc-200 group"
						>
							{notification.type === 'absensi' && (
								<Hand
									width={30}
									height={30}
									className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
								/>
							)}
							{notification.type === 'izin' && (
								<Handshake
									width={30}
									height={30}
									className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
								/>
							)}
							{notification.type === 'biodata' && (
								<IdCard
									width={30}
									height={30}
									className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
								/>
							)}
							{notification.type === 'pengumuman' && (
								<Newspaper
									width={30}
									height={30}
									className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
								/>
							)}
							{(notification.type === 'pengajuan' ||
								notification.type === 'laporan_penjualan') && (
								<FileSpreadsheet
									width={30}
									height={30}
									className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
								/>
							)}
							{/* <User
                                            className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
                                            width={30}
                                            height={30}
                                        ></User> */}

							<div className="flex flex-col justify-center flex-grow">
								<h1 className="font-bold text-zinc-700 text-xs">
									{/* {HighlightText(
                                                    user.full_name,
                                                    searchKeyword
                                                )} */}
									{notification.type === 'absensi' &&
										'Absensi Santri'}
									{notification.type === 'izin' &&
										'Izin Santri'}
									{notification.type === 'biodata' &&
										'Verifikasi Biodata'}
									{notification.type === 'pengajuan' &&
										'Pengajuan Dana'}
									{notification.type ===
										'laporan_penjualan' &&
										'Laporan Penjualan'}
									{notification.type === 'pengumuman' &&
										'Pengumuman'}
								</h1>
								<p className="text-[0.65rem] text-zinc-500">
									{notification.timestamp}
									{/* {HighlightText(
                                                    user.nomor_induk.toString(),
                                                    searchKeyword
                                                )} */}
								</p>
							</div>
							<div className="flex gap-3 items-center">
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<Button
												onClick={(e) => {
													handleDetailNotification(
														e,
														notification,
														i
													);
												}}
												className="hover:bg-zinc-200 focus:bg-zinc-200 active:bg-zinc-200 bg-transparent px-2 py-0.5 text-[#0095b2] border-2 border-[#0095b2] rounded-full"
											>
												{load === i && (
													<Loading color="fill-[#0095b2]" />
												)}
												{load !== i && (
													<ChevronRight
														width={18}
														height={18}
													/>
												)}
											</Button>
										</TooltipTrigger>
										<TooltipContent>
											<p>Detail Notifikasi</p>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							</div>
						</div>
					))
				) : (
					<div className="w-full flex p-8 bg-zinc-100 rounded-md justify-center flex-col items-center">
						<Image
							width={300}
							height={300}
							src="/not-found/not-found-img.webp"
							alt="not found image"
							loading="lazy"
							className="w-auto"
						/>
					</div>
				)}
			</div>
			<div className="pt-6 md:flex gap-2">
				{/* <Button className="w-full md:w-fit flex justify-center hover:bg-teal-700/[0.8] bg-teal-700">
                                <Link
                                    href="/dashboard/pengurus/santri/upload"
                                    className="w-full h-full flex items-center justify-center gap-2"
                                    onClick={() => {
                                        setIsOpen(true);
                                    }}
                                >
                                    <Upload /> <FileSpreadsheet /> Unggah data Santri
                                    (.xlsx)
                                </Link>
                            </Button>
                            <Button
                                onClick={handleDownload}
                                disabled={
                                    !is_users.current ||
                                    is_users.current.length === 0 ||
                                    load
                                }
                                className="items-centerr gap-2 mt-4 md:mt-0 w-full md md:w-fit flex justify-center bg-zinc-200/[0.5] hover:bg-zinc-200 text-teal-700"
                            >
                                {load ? (
                                    <>
                                        <Loading color="fill-teal-800" /> Mengunduh...
                                    </>
                                ) : (
                                    <>
                                        <Download /> <FileSpreadsheet /> Unduh data Santri
                                        (.xlsx)
                                    </>
                                )}
                            </Button> */}
			</div>
		</div>
	);
}
