'use client';

import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatTanggal } from '@/services/time';
import {
	CircleX,
	Image as ImageIcon,
	Hand,
	Frown,
	Handshake,
	MapPin,
	Fullscreen,
	Info,
	CalendarDays,
	Newspaper,
} from 'lucide-react';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import FormModalAnimate from '@/components/framer/FormModal';
import { useModalState, useAttendanceInfoState } from '@/lib/zustand';
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import * as React from 'react';
import type { Attendance } from '@/types';
import { useSession } from 'next-auth/react';
import NextImage from 'next/image';
import Maps from '@/components/part/Map';
import Link from 'next/link';
import { useNotificationsState } from '@/lib/zustand';
import Loading from '@/components/loading';

export default function Modal() {
	const { setIsOpen } = useModalState();
	const { attendanceInfo, setAttendanceInfo } = useAttendanceInfoState();
	const [errorMessage, setErrorMessage] = React.useState<null | string>(null);
	const [mapInfo, setMapInfo] = React.useState<string | null>(null);
	const [mapLink, setMapLink] = React.useState<string | null>(null);
	const [width, setWidth] = React.useState<number>(0);
	const { data: session } = useSession();
	const { toast } = useToast();
	const { notificationsInfo, setNotificationsInfo } = useNotificationsState();
	const [loading, setLoading] = React.useState<'terima' | 'tolak' | null>(
		null
	);

	const router = useRouter();

	React.useEffect(() => {
		setWidth(window.innerWidth);
		const handleResize = () => {
			setWidth(window.innerWidth);
		};
		window.addEventListener('resize', handleResize);
		return () => {
			window.removeEventListener('resize', handleResize);
		};
	}, []);

	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		router.back();
		setIsOpen(false);
		setAttendanceInfo(null);
	};

	const getMapInfo = async (latitude: number, longitude: number) => {
		if (attendanceInfo?.location) {
			setMapLink(
				`https://www.google.com/maps/place/${latitude},${longitude}/@${latitude},${longitude},${15}z/data=!3m1!1e3`
			);
			const info = await fetch(
				`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=id`
			);
			if (!info.ok) return;
			const data = await info.json();
			setMapInfo(data.display_name);
		}
	};

	const verifyAttendance = React.useCallback(
		async (e: React.MouseEvent<HTMLButtonElement>) => {
			e.preventDefault();
			if (
				session?.user?.sub_role !== 'pengurus' ||
				notificationsInfo === null
			)
				return;

			setErrorMessage(null);

			let status;
			if ((e.target as HTMLButtonElement).name === 'terima') {
				status = 'Diterima';
				setLoading('terima');
			} else {
				setLoading('tolak');
				status = 'Ditolak';
			}

			try {
				const res = await fetch('/api/attendance/verify', {
					method: 'PATCH',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						_id: attendanceInfo?._id,
						status,
						notif_id: notificationsInfo._id,
					}),
				});
				if (res?.ok) {
					toast({
						title: 'Berhasil Memverifikasi Absensi.',
						description: formatTanggal(new Date(Date.now())),
					});
					setIsOpen(false);
					setAttendanceInfo(null);
					setNotificationsInfo(null);
					router.back();
				}
			} catch (error) {
				setErrorMessage(
					'Gagal memverifikasi absensi, silahkan coba lagi.'
				);
			}
		},
		[]
	);

	React.useEffect(() => {
		if (attendanceInfo?.location) {
			getMapInfo(
				attendanceInfo.location.latitude,
				attendanceInfo?.location.longitude
			);
		}
	}, [attendanceInfo]);

	return (
		<div className="max-h-screen md:max-h-none backdrop-blur-[1px] absolute inset-0 bg-zinc-500/[0.3] flex justify-center md:p-4 overflow-y-auto">
			<div className="w-full max-h-screen flex justify-center items-center md:p-4">
				<FormModalAnimate
					drag={width >= 768}
					className="border-t bg-zinc-100 md:rounded-lg md:border-2 border-zinc-200 w-full h-full overflow-y-auto md:h-fit md:max-w-xl"
				>
					<HiddenToVisible
						IsClassName="w-full flex flex-col p-5 items-center justify-center"
						delay={1.3}
					>
						<div className="bg-[#0095b2]/[0.1] text-[#0095b2] p-2 mt-3 rounded-full">
							<Info width={40} height={40} />
						</div>
						<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
							Informasi Absensi
						</h1>
						<p className="px-2 text-center text-xs md:text-sm text-zinc-500">
							Status: {attendanceInfo?.status_verifikasi}
						</p>
						{errorMessage && (
							<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
								<CircleX width={22} height={22} />{' '}
								{errorMessage}
							</p>
						)}

						<div className="mt-4 p-2 lg:p-5 w-full flex flex-col">
							<div className="flex flex-col sm:flex-row gap-2 items-center">
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Status Absen
									</label>
									<div className="relative flex items-center">
										{attendanceInfo?.status_absen ===
											'hadir' && (
											<Hand
												width={18}
												height={18}
												className="absolute left-3 text-[#0095b2]"
											/>
										)}
										{attendanceInfo?.status_absen ===
											'sakit' && (
											<Frown
												width={18}
												height={18}
												className="absolute left-3 text-amber-500"
											/>
										)}
										{attendanceInfo?.status_absen ===
											'izin' && (
											<Handshake
												width={18}
												height={18}
												className="absolute left-3 text-amber-500"
											/>
										)}

										<Input
											type="text"
											readOnly
											value={attendanceInfo?.status_absen}
											className={`pl-8 mt-1 border ${
												attendanceInfo?.status_absen ===
												'hadir'
													? 'border-[#0095b2] text-[#0095b2] bg-[#0095b2]/[0.1]'
													: 'border-amber-500 text-amber-500 bg-amber-500/[0.1]'
											} font-medium`}
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Status Absensi yang Anda Submit
									</label>
								</div>
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Waktu Absen
									</label>
									<div className="relative flex items-center">
										<CalendarDays
											width={18}
											height={18}
											className="absolute left-3 text-zinc-800"
										/>
										<Input
											type="text"
											readOnly
											value={formatTanggal(
												new Date(
													attendanceInfo?.waktu_absen as Date
												) as Date
											)}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Waktu saat anda submit Absensi
									</label>
								</div>
							</div>
							<div className="w-full mt-4 flex flex-col">
								{attendanceInfo &&
									'keterangan' in attendanceInfo && (
										<>
											<label className="flex items-center gap-2 text-zinc-600 font-semibold tracking-tight text-sm">
												<Newspaper
													width={18}
													height={18}
													className="text-[#0095b2] left-3"
												/>
												Keterangan{' '}
												{attendanceInfo.status_absen}
											</label>
											<div className="relative flex">
												<textarea
													readOnly
													value={
														(attendanceInfo.keterangan as string) ||
														''
													}
													className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-16 mt-1 font-medium"
												/>
											</div>

											<label className="text-zinc-500 mb-4 tracking-tight text-xs mt-1">
												Keterangan{' '}
												{attendanceInfo.status_absen}{' '}
												yang Anda berikan.
											</label>
										</>
									)}

								<label className="flex items-center gap-2 text-zinc-600 font-semibold tracking-tight text-sm">
									<MapPin
										width={18}
										height={18}
										className="text-[#0095b2] left-3"
									/>
									Lokasi Absen
								</label>
								<div className="relative flex">
									<textarea
										readOnly
										value={(mapInfo as string) || ''}
										className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-16 mt-1 font-medium"
									/>
								</div>

								<label className="text-zinc-500 tracking-tight text-xs mt-1">
									Lokasi saat anda submit Absensi
								</label>
							</div>
							<div className="mt-5 w-full flex flex-col h-[100px] overflow-hidden rounded-md relative">
								<Maps
									long={
										attendanceInfo?.location
											?.longitude as number
									}
									lat={
										attendanceInfo?.location
											?.latitude as number
									}
								/>
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<Link
												href={
													(mapLink as string) ||
													'https://maps.google.com/'
												}
												className="absolute bottom-2 left-2 p-2 z-[9999999999] bg-zinc-800/[0.3] rounded-md backdrop-blur text-zinc-100"
												target="_blank"
											>
												<Fullscreen
													width={20}
													height={20}
												/>
											</Link>
										</TooltipTrigger>
										<TooltipContent>
											<p>Buka di Gogole Map</p>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							</div>
							{attendanceInfo &&
								'dokumentasi' in attendanceInfo && (
									<div className="w-full mt-4 flex flex-col">
										<label className="flex items-center gap-2 text-zinc-600 font-semibold tracking-tight text-sm">
											<ImageIcon
												width={18}
												height={18}
												className="text-[#0095b2] left-3"
											/>
											Dokumentasi Kegiatan
										</label>
										<label className="text-zinc-500 tracking-tight text-xs mt-1">
											Dokumentasi kegiatan yang ada
											lakukan
										</label>
										<div className="mt-5 w-full flex flex-col h-[100px] overflow-hidden rounded-md relative">
											<NextImage
												width={500}
												height={500}
												alt="dokumentasi"
												src={
													attendanceInfo.dokumentasi as string
												}
												className="w-full h-[100px] object-cover object-center rounded-md"
											/>
											<TooltipProvider>
												<Tooltip>
													<TooltipTrigger asChild>
														<Button
															onClick={() => {
																(
																	document.querySelector(
																		'.dialog-trigger'
																	) as HTMLButtonElement
																).click();
															}}
															className="text-5xl absolute bottom-2 left-2 p-2 z-[9999999999] bg-zinc-800/[0.3] rounded-md backdrop-blur text-zinc-100"
														>
															<Fullscreen
																style={{
																	width: '20px',
																	height: '20px',
																}}
															/>
														</Button>
													</TooltipTrigger>
													<TooltipContent>
														<p>Buka Layar Penuh</p>
													</TooltipContent>
												</Tooltip>
											</TooltipProvider>
											<AlertDialog>
												<AlertDialogTrigger asChild>
													<button className="hidden dialog-trigger"></button>
												</AlertDialogTrigger>
												<AlertDialogContent className="rounded-md box-border bg-transparent border-0 shadow-none p-2">
													<div className="grid w-full gap-4 bg-transparent relative justify-center">
														<NextImage
															src={
																attendanceInfo.dokumentasi as string
															}
															width={500}
															height={500}
															alt="dokumentasi"
															className="w-full h-fit object-cover object-center"
														/>
														<div className="w-full flex justify-center">
															<Button
																onClick={() => {
																	(
																		document.querySelector(
																			'.close-dialog'
																		) as HTMLButtonElement
																	).click();
																}}
																className="shadow-none w-fit border-none cancel-btn bg-transparent text-zinc-100 hover:bg-transparent focus:bg-transparent hover:text-zinc-100 focus:text-zinc-100"
															>
																<CircleX
																	style={{
																		width: '35px',
																		height: '35px',
																	}}
																/>
															</Button>
														</div>

														<AlertDialogCancel className="hidden close-dialog"></AlertDialogCancel>
													</div>
												</AlertDialogContent>
											</AlertDialog>
										</div>
									</div>
								)}
						</div>

						<div className="w-full flex flex-col px-2 lg:px-5 mt-4 mb-3">
							<div className="flex gap-3 flex-col">
								{session?.user?.sub_role === 'pengurus' && (
									<div className="md:flex gap-3">
										<Button
											name="terima"
											type="button"
											onClick={verifyAttendance}
											className="w-full flex justify-center items-center gap-2 hover:bg-[#0095b2]/[0.8] text-zinc-100 bg-[#0095b2]"
										>
											{loading === 'terima' && (
												<Loading />
											)}
											Terima
										</Button>
										<Button
											name="tolak"
											type="button"
											onClick={verifyAttendance}
											className="mt-3 md:mt-0 w-full flex justify-center items-center gap-2 hover:bg-red-400 text-zinc-100 bg-red-500"
										>
											{loading === 'tolak' && <Loading />}
											Tolak
										</Button>
									</div>
								)}
								<Button
									type="button"
									onClick={closeModal}
									className="w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
								>
									Tutup
								</Button>
							</div>
						</div>
					</HiddenToVisible>
				</FormModalAnimate>
			</div>
		</div>
	);
}
