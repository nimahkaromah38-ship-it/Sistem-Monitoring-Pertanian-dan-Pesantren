'use client';

import {
	DropdownMenu,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BsFileEarmarkPdf } from 'react-icons/bs';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import {
	useModalState,
	useDayPositionState,
	useScheduleInfoState,
} from '@/lib/zustand';
import { Skeleton } from '@/components/ui/skeleton';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import {
	ChevronDown,
	CircleChevronRight,
	Download,
	ArrowUpDown,
	CalendarCheck2,
	Timer,
	MapPin,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import type { Santri, Schedules, Days, DailySchedule } from '@/types';
import { usePathname } from 'next/navigation';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Image from 'next/image';
import { timeToMinutes } from '@/services/time';
import CryptoJS from 'crypto-js';
import { useHMState } from '@/lib/zustand';

export default function JadwalSantri() {
	const { isDay, setIsDay } = useDayPositionState();
	const { isOpen, setIsOpen } = useModalState();
	const { setScheduleInfo } = useScheduleInfoState();
	const path = usePathname();
	const { data: session } = useSession();
	const hari: number = new Date(Date.now()).getDay();
	const dayName = [
		'Minggu',
		'Senin',
		'Selasa',
		'Rabu',
		'Kamis',
		'Jumat',
		'Sabtu',
		'Satu Minggu',
	];
	const [_, setSchedule] = React.useState<Schedules | null>(null);
	const [days, setDays] = React.useState<Days[] | null>([]);
	const location = (session?.user as Santri)?.location;
	const { setHM } = useHMState();

	const handleGeneratePDF = async (): Promise<void> => {
		const element = document.getElementById('attendance-content');
		if (!element) return;
		if (!days || days?.length === 0 ? true : false) return;

		const canvas = await html2canvas(element, { scale: 2 });

		const pdf = new jsPDF('p', 'pt', 'a4');
		const pdfWidth = pdf.internal.pageSize.getWidth();
		const pdfHeight = pdf.internal.pageSize.getHeight();

		const availableWidth = pdfWidth - 2 * 20;
		const availableHeight = pdfHeight - 2 * 20;

		const imageData = canvas.toDataURL('image/png');
		const imgProps = pdf.getImageProperties(imageData);
		const ratio = availableWidth / imgProps.width;
		const pageCanvasHeight = availableHeight / ratio;
		let isDaye = 0;
		while (isDaye < canvas.height) {
			const pageCanvas = document.createElement('canvas');
			pageCanvas.width = canvas.width;
			pageCanvas.height = Math.min(
				pageCanvasHeight,
				canvas.height - isDaye
			);

			const ctx = pageCanvas.getContext('2d');
			if (!ctx) break;

			ctx.drawImage(
				canvas,
				0,
				isDaye,
				canvas.width,
				pageCanvas.height,
				0,
				0,
				canvas.width,
				pageCanvas.height
			);

			const pageData = pageCanvas.toDataURL('image/png');
			pdf.addImage(
				pageData,
				'PNG',
				20,
				20,
				availableWidth,
				pageCanvas.height * ratio
			);

			isDaye += pageCanvas.height;
			if (isDaye < canvas.height) {
				pdf.addPage();
			}
		}

		pdf.save(`jadwal_santri_${location}_${isDay}.pdf`);
	};

	function isCurrentTimeInRange(timeRange: string, day: string): boolean {
		if (day !== dayName[new Date().getDay()]) return false;
		const [startTime, endTime] = timeRange.split(' - ');
		const [startHour, startMinute] = startTime.split('.').map(Number);
		const [endHour, endMinute] = endTime.split('.').map(Number);

		const now = new Date();
		const currentMinutes = now.getHours() * 60 + now.getMinutes();
		const startMinutes = startHour * 60 + startMinute;
		const endMinutes = endHour * 60 + endMinute;

		return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
	}

	function isLowestTime(timeRange: string, day: string): boolean {
		if (day !== dayName[new Date().getDay()]) return false;
		const [startTime, endTime] = timeRange.split(' - ');
		const [startHour, startMinute] = startTime.split('.').map(Number);
		const [endHour, endMinute] = endTime.split('.').map(Number);

		const now = new Date();
		const currentMinutes = now.getHours() * 60 + now.getMinutes();
		const startMinutes = startHour * 60 + startMinute;
		const endMinutes = endHour * 60 + endMinute;

		return currentMinutes >= endMinutes;
	}

	function isNow(jadwal: Days[]) {
		const index = jadwal.findIndex(
			(item: Days) => item.day === dayName[new Date().getDay()]
		);
		if (index !== -1) {
			const [scheduleNow] = jadwal.splice(index, 1);
			jadwal.unshift(scheduleNow);
		}
		return jadwal;
	}

	const fetchSchedule = React.useCallback(async () => {
		if (location) {
			const response: Response = await fetch('/api/jadwal/get', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					location,
				}),
				cache: 'force-cache',
				next: {
					tags: ['get_schedule'],
				},
			});
			const result = await response.json();
			if (response?.ok) {
				setSchedule(result.data);
				const resultDays = result.data.days.sort((a: Days, b: Days) => {
					return dayName?.indexOf(a?.day) - dayName?.indexOf(b?.day);
				});
				resultDays.forEach((item: Days) => {
					return item.schedules.sort(
						(a: DailySchedule, b: DailySchedule): number => {
							return (
								timeToMinutes(a.time.split(' - ')?.[0]) -
								timeToMinutes(b.time.split(' - ')?.[0])
							);
						}
					);
				});
				resultDays.forEach((item: Days) =>
					item.schedules.map(
						(item) =>
							(item._id = CryptoJS.AES.encrypt(
								item._id as string,
								session?.user?._id as string
							).toString())
					)
				);
				setDays(resultDays);
			} else {
				setDays(null);
				console.error(result.message.message);
			}
		}
	}, [setSchedule, setDays, session?.user]);

	React.useEffect(() => {
		fetchSchedule();
	}, [path, fetchSchedule]);
	React.useEffect(() => {
		setIsDay(dayName[hari]);
	}, []);
	return (
		<div
			className={`py-3.5 flex flex-col w-full flex-grow ${
				isOpen ? 'max-h-screen overflow-y-hidden' : ''
			}`}
		>
			<h1 className="text-base md:text-lg text-zinc-800 font-bold flex gap-2 items-center">
				{(session?.user as Santri)?.location ? (
					<>
						<CalendarCheck2
							width={20}
							height={20}
							className="text-[#0095b2]"
						/>{' '}
						Jadwal Santri {(session?.user as Santri)?.location}
					</>
				) : (
					<>
						<CalendarCheck2
							width={20}
							height={20}
							className="text-[#0095b2]"
						/>
						<div>Jadwal Santri</div>
						<Skeleton className="mt-1 w-[50px] h-[14px] rounded-full" />
					</>
				)}
			</h1>
			{session?.user?.sub_role === 'pengurus' && (
				<p className="text-xs md:text-sm text-zinc-600 mt-2 max-w-[90ch]">
					Selamat datang di halaman manajemen jadwal. Di sini, Anda
					dapat dengan mudah menambahkan, mengedit, dan menghapus
					jadwal kegiatan.
				</p>
			)}
			<div className="w-full pt-1 pb-4 flex flex-col lg:flex-row justify-between mt-4 items-start lg:items-center">
				<div className="w-full lg:w-fit flex items-center sm:justify-between gap-2">
					<div className="text-start text-sm font-bold text-zinc-800 flex items-center gap-2">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									disabled={
										days && days?.length === 0
											? true
											: false
									}
									className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
								>
									<ArrowUpDown />{' '}
									{days && days?.length === 0
										? 'Hari'
										: isDay === dayName[new Date().getDay()]
										? `${isDay} ( Hari ini )`
										: isDay}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-48 text-zinc-600">
								<DropdownMenuRadioGroup
									value={isDay as string}
									onValueChange={setIsDay}
								>
									{dayName.map((item, index) => (
										<DropdownMenuRadioItem
											value={item}
											key={index}
										>
											{item ===
											dayName[new Date().getDay()]
												? `${item} ( Hari ini )`
												: item}
										</DropdownMenuRadioItem>
									))}
								</DropdownMenuRadioGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
					<Button className="lg:hidden flex-grow hover:bg-[#0095b2]/[0.8] bg-[#0095b2]">
						<Link
							href="/dashboard/pengurus/jadwal/tambah"
							className="w-full h-full"
							onClick={() => {
								setIsOpen(true);
								if (isDay === 'Satu Minggu')
									setIsDay(dayName[hari]);
							}}
						>
							+ Tambah Jadwal
						</Link>
					</Button>
				</div>
				{session?.user?.sub_role === 'pengurus' && (
					<div className="mt-2 lg:mt-0 flex gap-2 w-full justify-center lg:w-fit">
						<Button className="hidden lg:flex hover:bg-[#0095b2]/[0.8] bg-[#0095b2]">
							<Link
								href="/dashboard/pengurus/jadwal/tambah"
								className="w-full h-full"
								onClick={() => {
									setIsOpen(true);
									if (isDay === 'Satu Minggu')
										setIsDay(dayName[hari]);
								}}
							>
								+ Tambah Jadwal
							</Link>
						</Button>
					</div>
				)}
			</div>
			<div
				id="attendance-content"
				className="mt-3 w-full rounded-md relative h-fit overflow-hidden"
			>
				<div className="relative flex flex-col gap-3">
					<div
						className={`w-full text-center font-black ${
							isDay !== 'Satu Minggu'
								? 'text-zinc-100 bg-[#0095b2]'
								: 'text-zinc-800 bg-transparent'
						}  rounded-md py-1`}
					>
						{isDay !== 'Satu Minggu'
							? isDay === dayName[new Date().getDay()]
								? isDay.toUpperCase() + ' ( HARI INI )'
								: isDay?.toUpperCase()
							: 'JADWAL SATU MINGGU DI ' + location.toUpperCase()}
					</div>

					{days?.filter((item: Days) => item.day === isDay)?.[0] ? (
						days
							?.filter((item: Days) => item.day === isDay)?.[0]
							.schedules.map(
								(item: DailySchedule, index: number) => (
									<div
										key={index}
										className={`bg-zinc-100 hover:bg-zinc-200/[0.8] w-full flex flex-col lg:flex-row lg:justify-between gap-2 lg:gap-0 ${
											isCurrentTimeInRange(
												item.time,
												isDay as string
											)
												? 'border border-[#0095b2]'
												: ''
										} overflow-hidden rounded-md group`}
									>
										<div className="flex justify-center">
											<div className="px-2 lg:px-4 py-2 rounded text-sm font-bold text-zinc-600 flex justify-center items-center gap-2">
												{index + 1}
											</div>
											<div className="px-2 lg:px-4 py-2 text-sm font-bold text-[#0095b2] flex justify-center items-center gap-2">
												<Timer width={18} height={18} />
												{isCurrentTimeInRange(
													item.time,
													isDay as string
												)
													? 'Sedang Berlangsung'
													: isLowestTime(
															item.time,
															isDay as string
													  )
													? 'Sudah Selesai'
													: item.time}
											</div>
										</div>

										<div className="flex-grow overflow-hidden flex items-center lg:items-start gap-2 lg:gap-0 lg:flex-col py-2 px-4 bg-zinc-200/[0.5]  lg:bg-transparent rounded-md group-hover:bg-zinc-100 lg:group-hover:bg-zinc-200/[0.5] ">
											<div className="flex flex-col flex-grow">
												<h1 className="text-sm font-bold text-zinc-600 w-full">
													{item.title}
												</h1>
												<p className="text-xs text-zinc-500 hover:text-[#0095b2] mt-1 w-full flex items-center gap-1">
													<MapPin
														width={15}
														height={15}
													/>
													{item.location}
												</p>
												<p className="text-xs text-zinc-600 mt-1 w-full">
													{item.desc}
												</p>
											</div>

											{session?.user?.sub_role ===
												'pengurus' && (
												<TooltipProvider>
													<Tooltip>
														<TooltipTrigger asChild>
															<Link
																href="/dashboard/pengurus/jadwal/detail"
																onClick={() => {
																	setIsOpen(
																		true
																	);
																	setScheduleInfo(
																		{
																			judul_kegiatan:
																				item.title,
																			lokasi_kegiatan:
																				item.location,
																			deskripsi_kegiatan:
																				item.desc,
																			waktu_mulai:
																				item.time.split(
																					' - '
																				)?.[0],
																			waktu_selesai:
																				item.time.split(
																					' - '
																				)?.[1],
																			hari: isDay as string,
																			_id: item._id as string,
																		}
																	);
																}}
																className="lg:hidden p-0.5 text-[#0095b2] rounded-full"
															>
																<CircleChevronRight
																	width={20}
																	height={20}
																/>
															</Link>
														</TooltipTrigger>
														<TooltipContent>
															<p>Detail Jadwal</p>
														</TooltipContent>
													</Tooltip>
												</TooltipProvider>
											)}
										</div>

										<div className="hidden lg:flex items-center justify-center py-3 px-5 gap-4 w-auto">
											{session?.user?.sub_role ===
												'pengurus' &&
												isLowestTime(
													item.time,
													isDay as string
												) && (
													<TooltipProvider>
														<Tooltip>
															<TooltipTrigger
																asChild
															>
																<Button className="hidden lg:flex hover:bg-red-500/[0.8] bg-red-500">
																	<Link
																		href="/dashboard/pengurus/jadwal/absensi"
																		className="w-full h-full"
																		onClick={async () => {
																			setIsOpen(
																				true
																			);
																			setHM(
																				item.time
																			);
																			setScheduleInfo(
																				{
																					judul_kegiatan:
																						item.title,
																					lokasi_kegiatan:
																						item.location,
																					deskripsi_kegiatan:
																						item.desc,
																					waktu_mulai:
																						item.time.split(
																							' - '
																						)?.[0],
																					waktu_selesai:
																						item.time.split(
																							' - '
																						)?.[1],
																					hari: isDay as string,
																					_id: item._id as string,
																				}
																			);
																		}}
																	>
																		Cek
																		Absen
																	</Link>
																</Button>
															</TooltipTrigger>
															<TooltipContent>
																<p>
																	Cek Siapa
																	Saja Yang
																	Absen
																</p>
															</TooltipContent>
														</Tooltip>
													</TooltipProvider>
												)}

											{session?.user?.sub_role ===
												'pengurus' && (
												<TooltipProvider>
													<Tooltip>
														<TooltipTrigger asChild>
															<Link
																href="/dashboard/pengurus/jadwal/detail"
																onClick={() => {
																	setIsOpen(
																		true
																	);
																	setScheduleInfo(
																		{
																			judul_kegiatan:
																				item.title,
																			lokasi_kegiatan:
																				item.location,
																			deskripsi_kegiatan:
																				item.desc,
																			waktu_mulai:
																				item.time.split(
																					' - '
																				)?.[0],
																			waktu_selesai:
																				item.time.split(
																					' - '
																				)?.[1],
																			hari: isDay as string,
																			_id: item._id as string,
																		}
																	);
																}}
																className="p-0.5 text-[#0095b2] border-2 border-[#0095b2] rounded-full"
															>
																<ChevronDown
																	width={18}
																	height={18}
																/>
															</Link>
														</TooltipTrigger>
														<TooltipContent>
															<p>Detail Jadwal</p>
														</TooltipContent>
													</Tooltip>
												</TooltipProvider>
											)}
										</div>
										{session?.user?.sub_role ===
											'pengurus' &&
											isLowestTime(
												item.time,
												isDay as string
											) && (
												<div className="w-full px-4 flex lg:hidden">
													<TooltipProvider>
														<Tooltip>
															<TooltipTrigger
																asChild
															>
																<Button className="w-full flex lg:hidden hover:bg-red-500/[0.8] bg-red-500">
																	<Link
																		href="/dashboard/pengurus/jadwal/absensi"
																		className="w-full h-full"
																		onClick={async () => {
																			setIsOpen(
																				true
																			);
																			setHM(
																				item.time
																			);
																			setScheduleInfo(
																				{
																					judul_kegiatan:
																						item.title,
																					lokasi_kegiatan:
																						item.location,
																					deskripsi_kegiatan:
																						item.desc,
																					waktu_mulai:
																						item.time.split(
																							' - '
																						)?.[0],
																					waktu_selesai:
																						item.time.split(
																							' - '
																						)?.[1],
																					hari: isDay as string,
																					_id: item._id as string,
																				}
																			);
																		}}
																	>
																		Cek
																		Absen
																	</Link>
																</Button>
															</TooltipTrigger>
															<TooltipContent>
																<p>
																	Cek Siapa
																	Saja Yang
																	Absen
																</p>
															</TooltipContent>
														</Tooltip>
													</TooltipProvider>
												</div>
											)}
									</div>
								)
							)
					) : isDay === 'Satu Minggu' ? (
						<>
							{days && days.length > 0 ? (
								isNow(days as Days[]).map(
									(day: Days, index: number) => (
										<div
											key={index}
											className="relative flex flex-col gap-3"
										>
											<div
												className={`w-full text-center font-black ${
													day.day ===
													dayName[new Date().getDay()]
														? 'bg-[#0095b2]  text-zinc-100'
														: 'bg-zinc-100 text-[#0095b2] border border-zinc-200'
												} rounded-md py-1`}
											>
												{day.day ===
												dayName[new Date().getDay()]
													? `${day.day.toUpperCase()} ( HARI INI )`
													: day.day.toUpperCase()}
											</div>
											{day.schedules.map(
												(
													item: DailySchedule,
													index: number
												) => (
													<div
														key={index}
														className={`bg-zinc-100 hover:bg-zinc-200/[0.8] w-full flex flex-col lg:flex-row lg:justify-between gap-2 lg:gap-0 ${
															isCurrentTimeInRange(
																item.time,
																day.day
															)
																? 'border border-[#0095b2]'
																: ''
														} overflow-hidden rounded-md group`}
													>
														<div className="flex justify-center">
															<div className="px-2 lg:px-4 py-2 rounded text-sm font-bold text-zinc-600 flex justify-center items-center gap-2">
																{index + 1}
															</div>
															<div className="px-2 lg:px-4 py-2 text-sm font-bold text-[#0095b2] flex justify-center items-center gap-2">
																<Timer
																	width={18}
																	height={18}
																/>
																{isCurrentTimeInRange(
																	item.time,
																	day.day
																)
																	? 'Sedang Berlangsung'
																	: item.time}
															</div>
														</div>

														<div className="flex-grow overflow-hidden flex items-center lg:items-start gap-2 lg:gap-0 lg:flex-col py-2 px-4 bg-zinc-200/[0.5]  lg:bg-transparent rounded-md group-hover:bg-zinc-100 lg:group-hover:bg-zinc-200/[0.5] ">
															<div className="flex flex-col flex-grow">
																<h1 className="text-sm font-bold text-zinc-600 w-full">
																	{item.title}
																</h1>
																<p className="text-xs text-zinc-500 hover:text-[#0095b2] mt-1 w-full flex items-center gap-1">
																	<MapPin
																		width={
																			15
																		}
																		height={
																			15
																		}
																	/>
																	{
																		item.location
																	}
																</p>
																<p className="text-xs text-zinc-600 mt-1 w-full">
																	{item.desc}
																</p>
															</div>

															{session?.user
																?.sub_role ===
																'pengurus' && (
																<TooltipProvider>
																	<Tooltip>
																		<TooltipTrigger
																			asChild
																		>
																			<Link
																				href="/dashboard/pengurus/jadwal/detail"
																				onClick={() => {
																					setIsOpen(
																						true
																					);
																					setScheduleInfo(
																						{
																							judul_kegiatan:
																								item.title,
																							lokasi_kegiatan:
																								item.location,
																							deskripsi_kegiatan:
																								item.desc,
																							waktu_mulai:
																								item.time.split(
																									' - '
																								)?.[0],
																							waktu_selesai:
																								item.time.split(
																									' - '
																								)?.[1],
																							hari: isDay as string,
																							_id: item._id as string,
																						}
																					);
																				}}
																				className="lg:hidden p-0.5 text-[#0095b2] rounded-full"
																			>
																				<CircleChevronRight
																					width={
																						20
																					}
																					height={
																						20
																					}
																				/>
																			</Link>
																		</TooltipTrigger>
																		<TooltipContent>
																			<p>
																				Detail
																				Jadwal
																			</p>
																		</TooltipContent>
																	</Tooltip>
																</TooltipProvider>
															)}
														</div>
														<div className="hidden lg:flex items-center justify-center py-3 px-5">
															{session?.user
																?.sub_role ===
																'pengurus' && (
																<TooltipProvider>
																	<Tooltip>
																		<TooltipTrigger
																			asChild
																		>
																			<Link
																				href="/dashboard/pengurus/jadwal/detail"
																				onClick={() => {
																					setIsOpen(
																						true
																					);
																					setScheduleInfo(
																						{
																							judul_kegiatan:
																								item.title,
																							lokasi_kegiatan:
																								item.location,
																							deskripsi_kegiatan:
																								item.desc,
																							waktu_mulai:
																								item.time.split(
																									' - '
																								)?.[0],
																							waktu_selesai:
																								item.time.split(
																									' - '
																								)?.[1],
																							hari: isDay as string,
																							_id: item._id as string,
																						}
																					);
																				}}
																				className="p-0.5 text-[#0095b2] border-2 border-[#0095b2] rounded-full"
																			>
																				<ChevronDown
																					width={
																						18
																					}
																					height={
																						18
																					}
																				/>
																			</Link>
																		</TooltipTrigger>
																		<TooltipContent>
																			<p>
																				Detail
																				Jadwal
																			</p>
																		</TooltipContent>
																	</Tooltip>
																</TooltipProvider>
															)}
														</div>
													</div>
												)
											)}
										</div>
									)
								)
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
						</>
					) : (
						<>
							{days && days.length === 0 ? (
								Array(5)
									.fill(0)
									.map((item: number, index: number) => (
										<div
											key={index}
											className={`bg-zinc-100 w-full flex flex-col lg:flex-row lg:justify-between gap-2 lg:gap-0 overflow-hidden rounded-md group`}
										>
											<div className="flex justify-center">
												<div className="px-2 lg:px-4 py-2 rounded text-sm font-bold text-zinc-600 flex justify-center items-center gap-2">
													<Skeleton className="w-[20px] h-[20px] rounded-full" />
												</div>
												<div className="px-2 lg:px-4 py-2 text-sm font-bold text-[#0095b2] flex justify-center items-center gap-2">
													<Skeleton className="w-[120px] h-[15px] rounded-full" />
												</div>
											</div>

											<div className="flex-grow overflow-hidden flex items-center lg:items-start gap-2 lg:gap-0 lg:flex-col py-2 px-4 bg-zinc-200/[0.5] lg:bg-transparent rounded-md">
												<div className="flex flex-col flex-grow">
													<div className="text-sm font-bold text-zinc-600 w-full">
														<Skeleton className="w-full lg:w-[120px] max-w-[120px] h-[12px] rounded-full" />
													</div>
													<div className="text-xs text-zinc-600 mt-1 w-full">
														<Skeleton className="w-full lg:w-[230px] max-w-[230px] h-[8px] rounded-full" />
													</div>
													<div className="text-xs text-zinc-600 mt-1 w-full">
														<Skeleton className="w-full lg:w-[230px] max-w-[230px] h-[8px] rounded-full" />
													</div>
												</div>
												<div className="lg:hidden p-0.5 text-[#0095b2] rounded-full">
													<Skeleton className="w-[20px] h-[20px] rounded-full" />
												</div>
											</div>
											<div className="hidden lg:flex items-center justify-center py-3 px-5">
												<div className="p-0.5 rounded-full">
													<Skeleton className="w-[20px] h-[20px] rounded-full" />
												</div>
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
						</>
					)}
				</div>
			</div>
			<div className="pt-6 md:flex gap-2">
				<Button
					disabled={!days || days?.length === 0 ? true : false}
					onClick={handleGeneratePDF}
					className="items-centerr gap-2 mt-4 md:mt-0 w-full md md:w-fit flex justify-center bg-red-600 hover:bg-red-400 text-zinc-100"
				>
					<Download /> <BsFileEarmarkPdf /> Unduh data Jadwal (.pdf)
				</Button>
			</div>
		</div>
	);
}
