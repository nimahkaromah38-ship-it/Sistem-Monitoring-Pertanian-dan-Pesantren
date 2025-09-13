'use client';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import {
	useModalState,
	useDayPositionState,
	useScheduleInfoState,
	useAttendanceInfoState,
} from '@/lib/zustand';
import { Skeleton } from '@/components/ui/skeleton';
import {
	UserPen,
	MapPin,
	Timer,
	Hand,
	Info,
	TriangleAlert,
} from 'lucide-react';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import Link from 'next/link';
import * as React from 'react';
import type { Santri, ScheduleAggregate } from '@/types';
import { usePathname } from 'next/navigation';
import { timeToMinutes } from '@/services/time';
import { formatTanggal } from '@/services/time';

export default function AbsensiSantri() {
	const { setScheduleInfo } = useScheduleInfoState();
	const { setAttendanceInfo } = useAttendanceInfoState();
	const { isOpen, setIsOpen } = useModalState();
	const { isDay, setIsDay } = useDayPositionState();
	const path = usePathname();
	const { data: session } = useSession();
	const location = (session?.user as Santri)?.location;
	const today = new Date();
	const pastDate = new Date();
	pastDate.setDate(today.getDate() - 7);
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
	const [_, setSchedule] = React.useState<ScheduleAggregate[] | null>(null);
	const [sortedSchedule, setSortedSchedule] = React.useState<
		ScheduleAggregate[] | null
	>(null);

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

	function isNow(jadwal: ScheduleAggregate[], day: string) {
		const index = jadwal.findIndex((item: ScheduleAggregate) =>
			isCurrentTimeInRange(item.schedule.time, day)
		);
		if (index !== -1) {
			const [scheduleNow] = jadwal.splice(index, 1);
			jadwal.unshift(scheduleNow);
		}
		return jadwal;
	}

	const fetchSchedule = React.useCallback(async () => {
		if (location) {
			const response: Response = await fetch('/api/attendance/get/id', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					day: isDay,
				}),
				cache: 'no-store',
			} as RequestInit);
			const result = await response.json();
			if (response?.ok) {
				setSchedule(result.data);
				const sortedResult = result.data.sort(
					(a: ScheduleAggregate, b: ScheduleAggregate): number => {
						return (
							timeToMinutes(a.schedule.time.split(' - ')[0]) -
							timeToMinutes(b.schedule.time.split(' - ')[0])
						);
					}
				);

				setSortedSchedule(sortedResult);
				console.log('sorted result', sortedResult);
			} else {
				setSortedSchedule(null);
				console.error(result.message.message);
			}
		}
	}, [setSchedule, setSortedSchedule, session?.user]);

	React.useEffect(() => {
		setIsDay(dayName[hari]);
		console.log(sortedSchedule);
	}, []);

	React.useEffect(() => {
		fetchSchedule();
	}, [path, fetchSchedule]);

	return (
		<div
			className={`py-3.5 flex flex-col w-full flex-grow ${
				isOpen ? 'max-h-screen overflow-y-hidden' : ''
			}`}
		>
			<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
				<UserPen width={20} height={20} className="text-[#0095b2]" />{' '}
				Absensi
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Data Absensi Santri akan muncul dibawah jika ada agenda yang
				akan dilaksanakan di lokasi ini. Anda dapat memverifikasi
				absensi dari para Santri
			</p>
			<div className="w-full pt-1 pb-4 flex mt-4 items-center justify-center">
				<h1 className="p-1.5 w-full text-center text-base md:text-lg text-zinc-100 bg-[#0095b2] rounded-md font-bold">
					{isDay}, {formatTanggal(new Date(Date.now())).split(',')[1]}
				</h1>
			</div>
			<div className="w-full flex flex-col gap-2 mt-3">
				{sortedSchedule &&
					sortedSchedule.length > 0 &&
					isNow(
						sortedSchedule as ScheduleAggregate[],
						isDay as string
					).map((item: ScheduleAggregate, index: number) => (
						<div
							key={index}
							className={`bg-zinc-100 hover:bg-zinc-200/[0.8] w-full flex flex-col lg:flex-row lg:justify-between gap-2 lg:gap-0 ${
								isCurrentTimeInRange(
									item.schedule.time,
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
										item.schedule.time,
										isDay as string
									)
										? 'Sedang Berlangsung'
										: item.schedule.time}
								</div>
							</div>

							<div className="flex-grow overflow-hidden flex items-center lg:items-start gap-2 lg:gap-0 lg:flex-col py-2 px-4 bg-zinc-200/[0.5]  lg:bg-transparent rounded-md group-hover:bg-zinc-100 lg:group-hover:bg-zinc-200/[0.5] ">
								<div className="flex flex-col flex-grow">
									<h1 className="text-sm font-bold text-zinc-600 w-full">
										{item.schedule.title}
									</h1>
									<p className="text-xs text-zinc-500 hover:text-[#0095b2] mt-1 w-full flex items-center gap-1">
										<MapPin width={15} height={15} />
										{item.schedule.location}
									</p>
									<p className="text-xs text-zinc-600 mt-1 w-full">
										{item.schedule.desc}
									</p>
								</div>
							</div>
							<div className="flex items-center justify-center py-3 px-5">
								{Number(
									`${new Date().getHours()}${
										new Date().getMinutes() < 10 ? '0' : ''
									}${new Date().getMinutes()}`
								) >
									Number(
										`${item.schedule.time
											.split(' - ')[1]
											.split(':')[0]
											.split('.')
											.join('')}`
									) &&
									item.attendanceData.length == 0 && (
										<div
											className={`w-full lg:w-fit flex justify-center gap-2 items-center hover:bg-red-500/[0.8] text-zinc-100 bg-red-500 px-4 py-1 rounded-md`}
										>
											<TriangleAlert
												width={18}
												height={18}
											/>
											Anda Terlambat
										</div>
									)}
								{item.attendanceData.length !== 0 && (
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													className={`w-full lg:w-fit flex justify-center hover:bg-[#0095b2]/[0.2] text-[#0095b2] border border-[#0095b2] bg-transparent`}
												>
													<Link
														onClick={() => {
															setIsOpen(true);
															setAttendanceInfo(
																item
																	.attendanceData[0]
															);
														}}
														href={`/dashboard/${session?.user?.sub_role}/absensi/info`}
														className="w-full h-full flex items-center justify-center gap-2"
													>
														<Info
															width={18}
															height={18}
														/>
														Info Absensi
													</Link>
												</Button>
											</TooltipTrigger>
											<TooltipContent>
												<p>Cek Update Info Absensi</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								)}
								{isCurrentTimeInRange(
									item.schedule.time,
									isDay as string
								) &&
									item.attendanceData.length === 0 && (
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<Button
														className={`w-full lg:w-fit flex justify-center ${
															!isCurrentTimeInRange(
																item.schedule
																	.time,
																isDay as string
															)
																? 'cursor-not-allowed bg-zinc-200 text-zinc-500'
																: 'hover:bg-[#0095b2]/[0.8] bg-[#0095b2]'
														}`}
													>
														<Link
															href={`/dashboard/${session?.user?.sub_role}/absensi/submit`}
															onClick={() => {
																setIsOpen(true);
																setScheduleInfo(
																	{
																		judul_kegiatan:
																			item
																				.schedule
																				.title,
																		lokasi_kegiatan:
																			item
																				.schedule
																				.location,
																		deskripsi_kegiatan:
																			item
																				.schedule
																				.desc,
																		waktu_mulai:
																			item.schedule.time.split(
																				' - '
																			)[0],
																		waktu_selesai:
																			item.schedule.time.split(
																				' - '
																			)[1],
																		hari: isDay as string,
																		_id: item
																			.schedule
																			._id as string,
																	}
																);
															}}
															className="w-full h-full flex items-center justify-center gap-2"
														>
															<Hand
																width={18}
																height={18}
															/>
															Absen
														</Link>
													</Button>
												</TooltipTrigger>
												<TooltipContent>
													<p>Lakukan Absensi</p>
												</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									)}
							</div>
						</div>
					))}
				{!sortedSchedule &&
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

								<div className="flex-grow flex-col overflow-hidden flex items-center lg:items-start gap-2 lg:gap-0 lg:flex-col py-2 px-4 bg-zinc-200/[0.5] lg:bg-transparent rounded-md">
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
								<div className="w-full md:w-fit items-center justify-center py-3 px-5">
									<div className="p-0.5 rounded-full">
										<Skeleton className="w-full lg:w-[120px] h-[20px] rounded-full" />
									</div>
								</div>
							</div>
						))}
				{sortedSchedule && sortedSchedule.length === 0 && (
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
		</div>
	);
}
