'use client';

import { useSession } from 'next-auth/react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { User, CircleX, CalendarCheck2 } from 'lucide-react';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import {
	JudulKegiatanScheduleSchema,
	LokasiKegiatanScheduleSchema,
	DeskripsiKegiatanScheduleSchema,
	FormScheduleSchema,
	JamScheduleSchema,
} from '@/lib/zod';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	DropdownMenu,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { z } from 'zod';
import FormModalAnimate from '@/components/framer/FormModal';
import Loading from '@/components/loading';
import { useModalState, useDayPositionState } from '@/lib/zustand';
import * as React from 'react';
import type { Santri } from '@/types';
import { set } from 'mongoose';
import { formatTanggal } from '@/services/time';

export default function Modal() {
	const { setIsOpen } = useModalState();
	const { data: session } = useSession();
	const { toast } = useToast();
	const { isDay, setIsDay } = useDayPositionState();
	const [width, setWidth] = React.useState<number>(0);
	const [Role, setRole] = React.useState('Semester');
	const [status, setStatus] = React.useState<'mahasiswa' | 'siswa'>(
		'mahasiswa'
	);

	const [locationMessage, setLocationMessage] = React.useState<null | string>(
		null
	);
	const [judulKegiatanMessage, setJudulKegiatanMessage] = React.useState<
		null | string
	>(null);
	const [deskripsiKegiatanMessage, setDeskripsiKegiatanMessage] =
		React.useState<null | string>(null);
	const [jamKegiatanMessage, setJamKegiatanMessage] = React.useState<
		null | string
	>();
	const [errorMessage, setErrorMessage] = React.useState<null | string>(null);
	const [load, setLoad] = React.useState<boolean>(false);
	const [hourPosition, setHourPosition] = React.useState<string>('00');
	const [minutePosition, setMinutePosition] = React.useState<string>('00');
	const [endHourPosition, setEndHourPosition] = React.useState<string>('00');
	const [endMinutePosition, setEndMinutePosition] =
		React.useState<string>('00');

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

	const router = useRouter();
	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		router.back();
		setIsOpen(false);
	};
	const location = (session?.user as Santri)?.location;

	const hours: Array<string> = [];
	const minutes: Array<string> = [];
	for (let i = 0; i < 24; i++) {
		hours.push(String(i).padStart(2, '0'));
	}
	for (let i = 0; i < 60; i++) {
		minutes.push(String(i).padStart(2, '0'));
	}

	const handleChange = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			const { name, value } = e.target;
			try {
				switch (name) {
					case 'judul_kegiatan':
						JudulKegiatanScheduleSchema.parse(value);
						setJudulKegiatanMessage(null);
						break;
					case 'location':
						LokasiKegiatanScheduleSchema.parse(value);
						setLocationMessage(null);
						break;
					case 'desc':
						DeskripsiKegiatanScheduleSchema.parse(value);
						setDeskripsiKegiatanMessage(null);
						break;

					default:
						break;
				}
			} catch (err) {
				if (err instanceof z.ZodError) {
					const firstError =
						err.errors[0]?.message || 'Invalid input';
					switch (name) {
						case 'judul_kegiatan':
							setJudulKegiatanMessage(firstError);
							break;
						case 'location':
							setLocationMessage(firstError);
							break;
						case 'desc':
							setDeskripsiKegiatanMessage(firstError);
							break;
						default:
							break;
					}
				}
			}
		},
		[]
	);

	const HandleAddSchedule = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const form = e.target as HTMLFormElement;
		const formData = {
			judul_kegiatan: form['judul_kegiatan'].value,
			location: form['location'].value,
			desc: form['desc'].value,
			jam: {
				waktu_mulai: {
					jam: hourPosition,
					menit: minutePosition,
				},
				waktu_selesai: {
					jam: endHourPosition,
					menit: endMinutePosition,
				},
			},
			hari: isDay,
		};

		try {
			const result = FormScheduleSchema.parse(formData);
			setLoad(true);
			setErrorMessage(null);
			const response = await fetch('/api/jadwal/add', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					data: result,
				}),
				cache: 'no-store',
			});
			const resultFetch = await response.json();
			if (response?.ok) {
				setLoad(false);
				toast({
					title: `Jadwal Hari ${isDay} Berhasil Ditambahkan.`,
					description: formatTanggal(new Date(Date.now())),
				});
				await fetch('/api/revalidate', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						tag: 'get_schedule',
					}),
				});
				router.back();
				router.refresh();
				setIsOpen(false);
			} else {
				setLoad(false);
				setErrorMessage(`Error: ${resultFetch.message.message}`);
			}
		} catch (err) {
			if (err instanceof z.ZodError) {
				const firstError = err.errors[0];

				switch (firstError?.path[0]) {
					case 'semester':
					case 'kelas':
						const isrole =
							firstError?.path[0] == 'semester'
								? 'mahasiswa'
								: 'siswa';
						form[isrole]?.focus();
						setDeskripsiKegiatanMessage(firstError?.message);
						break;
					case 'nomor_induk':
						setLocationMessage(firstError?.message);
						form[firstError?.path[0]]?.focus();
						break;
					case 'full_name':
						setJudulKegiatanMessage(firstError?.message);
						form[firstError?.path[0]]?.focus();
						break;

					default:
						break;
				}
			}
		}
	};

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

	React.useEffect(() => {
		try {
			const result = JamScheduleSchema.parse({
				waktu_mulai: {
					jam: hourPosition,
					menit: minutePosition,
				},
				waktu_selesai: {
					jam: endHourPosition,
					menit: endMinutePosition,
				},
			});
			if (
				Number(result.waktu_mulai.jam + result.waktu_mulai.menit) >
				Number(result.waktu_selesai.jam + result.waktu_selesai.menit)
			) {
				setJamKegiatanMessage(
					'Waktu Mulai Tidak Boleh Lebih Besar Dari Waktu Selesai'
				);
			} else {
				setJamKegiatanMessage(null);
			}
			console.log(result);
		} catch (err) {
			if (err instanceof z.ZodError) {
				setJamKegiatanMessage(err.errors[0]?.message);
			}
		}
	}, [hourPosition, minutePosition, endHourPosition, endMinutePosition]);

	return (
		<div className="max-h-screen md:max-h-none backdrop-blur-[1px] absolute inset-0 bg-zinc-500/[0.3] flex justify-center md:p-4">
			<div className="w-full max-h-screen flex justify-center items-center md:p-4">
				<FormModalAnimate
					drag={width >= 768}
					className="border-t bg-zinc-100 md:rounded-lg md:border-2 border-zinc-200 w-full h-full md:h-fit md:max-w-2xl"
				>
					<HiddenToVisible
						IsClassName="w-full flex flex-col p-5 items-center"
						delay={1.3}
					>
						<div className="bg-[#0095b2]/[0.1] text-[#0095b2] p-2 mt-3 rounded-full">
							<CalendarCheck2 width={40} height={40} />
						</div>
						<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
							Tambah Jadwal Hari {isDay}
						</h1>
						<p className="text-xs md:text-sm text-zinc-500">
							Masukan Data Jadwal yang akan ditambahkan
						</p>
						{errorMessage && (
							<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
								<CircleX width={22} height={22} />{' '}
								{errorMessage}
							</p>
						)}

						<form
							noValidate
							onSubmit={HandleAddSchedule}
							name={status}
							className="w-full flex flex-col p-2 lg:p-5"
						>
							<div className="w-full flex flex-col md:flex-row mt-5 gap-2 md:gap-4">
								<div className="w-full md:w-1/2 flex flex-col">
									<div className="flex flex-col relative">
										<Input
											onChange={handleChange}
											type="text"
											name="judul_kegiatan"
											id="judul_kegiatan"
											className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
											placeholder="judul_kegiatan"
										></Input>
										<label
											htmlFor="judul_kegiatan"
											className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
										>
											Judul Kegiatan
										</label>
									</div>

									{judulKegiatanMessage && (
										<p className="text-red-500 font-medium text-xs mt-3 px-3">
											{judulKegiatanMessage}
										</p>
									)}
									<div className="flex flex-col relative mt-5">
										<textarea
											onChange={handleChange}
											name="location"
											id="location"
											className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
											placeholder="location"
										></textarea>
										<label
											htmlFor="location"
											className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
										>
											Lokasi Kegiatan
										</label>
									</div>

									{locationMessage && (
										<p className="text-red-500 font-medium text-xs mt-3 px-3">
											{locationMessage}
										</p>
									)}
								</div>

								<div className="w-full mt-3 md:mt-0 md:w-1/2 flex flex-col">
									<div className="flex w-full gap-2">
										<div className="flex w-1/2">
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<div className="flex flex-col items-center relative w-full">
														<Input
															type="button"
															id="waktu_mulai"
															name="waktu_mulai"
															className="peer placeholder:text-transparent px-4 py-2 appearance-none flex text-center justify-center items-center text-[#0095b2] font-black cursor-pointer"
															placeholder="waktu_mulai"
															value={
																hourPosition +
																' : ' +
																minutePosition
															}
														></Input>
														<label
															htmlFor="waktu_mulai"
															className="text-xs text-zinc-600 bg-zinc-100 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1 cursor-pointer"
														>
															Waktu Mulai
														</label>
													</div>
												</DropdownMenuTrigger>
												<DropdownMenuContent className="w-full text-zinc-600 m-0 flex bg-zinc-100 gap-1">
													<DropdownMenuRadioGroup
														className="max-h-[10rem] overflow-y-scroll scrollbar-hide"
														value={hourPosition}
														onValueChange={
															setHourPosition
														}
													>
														<div className="w-full bg-[#0095b2] py-1 rounded sticky top-0 z-[59] text-xs font-bold text-zinc-100 text-center flex justify-center items-center shadow-md shadow-zinc-300">
															Jam
														</div>
														{hours.map(
															(
																hour: string,
																index: number
															) => (
																<DropdownMenuRadioItem
																	key={index}
																	value={hour}
																	className="cursor-pointer text-center flex justify-center items-center text-zinc-500"
																>
																	{hour}
																</DropdownMenuRadioItem>
															)
														)}
													</DropdownMenuRadioGroup>
													<DropdownMenuRadioGroup
														value={minutePosition}
														onValueChange={
															setMinutePosition
														}
														className="max-h-[10rem] overflow-y-scroll scrollbar-hide"
													>
														<div className="w-full bg-[#0095b2] py-1 rounded sticky top-0 z-[59] text-xs font-bold text-zinc-100 text-center flex justify-center items-center shadow-md shadow-zinc-300">
															Menit
														</div>
														{minutes.map(
															(
																minute: string,
																index: number
															) => (
																<DropdownMenuRadioItem
																	key={index}
																	value={
																		minute
																	}
																	className="text-center flex justify-center items-center text-zinc-500 cursor-pointer"
																>
																	{minute}
																</DropdownMenuRadioItem>
															)
														)}
													</DropdownMenuRadioGroup>
												</DropdownMenuContent>
											</DropdownMenu>
										</div>
										<div className="flex w-1/2">
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<div className="flex flex-col items-center relative w-full">
														<Input
															type="button"
															name="waktu_selesai"
															id="waktu_selesai"
															className="peer placeholder:text-transparent px-4 py-2 appearance-none flex text-center justify-center items-center text-[#0095b2] font-black cursor-pointer"
															placeholder="waktu_selesai"
															value={
																endHourPosition +
																' : ' +
																endMinutePosition
															}
														></Input>
														<label
															htmlFor="waktu_selesai"
															className="text-xs text-zinc-600 bg-zinc-100 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1 cursor-pointer"
														>
															Waktu Selesai
														</label>
													</div>
												</DropdownMenuTrigger>
												<DropdownMenuContent className="w-full text-zinc-600 m-0 flex bg-zinc-100 gap-1">
													<DropdownMenuRadioGroup
														className="max-h-[10rem] overflow-y-scroll scrollbar-hide"
														value={endHourPosition}
														onValueChange={
															setEndHourPosition
														}
													>
														<div className="w-full bg-[#0095b2] py-1 rounded sticky top-0 z-[59] text-xs font-bold text-zinc-100 text-center flex justify-center items-center shadow-md shadow-zinc-300">
															Jam
														</div>
														{hours.map(
															(
																hour: string,
																index: number
															) => (
																<DropdownMenuRadioItem
																	key={index}
																	value={hour}
																	className="text-center flex justify-center items-center text-zinc-500 cursor-pointer"
																>
																	{hour}
																</DropdownMenuRadioItem>
															)
														)}
													</DropdownMenuRadioGroup>
													<DropdownMenuRadioGroup
														value={
															endMinutePosition
														}
														onValueChange={
															setEndMinutePosition
														}
														className="max-h-[10rem] overflow-y-scroll scrollbar-hide"
													>
														<div className="w-full bg-[#0095b2] py-1 rounded sticky top-0 z-[59] text-xs font-bold text-zinc-100 text-center flex justify-center items-center shadow-md shadow-zinc-300">
															Menit
														</div>
														{minutes.map(
															(
																minute: string,
																index: number
															) => (
																<DropdownMenuRadioItem
																	key={index}
																	value={
																		minute
																	}
																	className="text-center flex justify-center items-center text-zinc-500 cursor-pointer"
																>
																	{minute}
																</DropdownMenuRadioItem>
															)
														)}
													</DropdownMenuRadioGroup>
												</DropdownMenuContent>
											</DropdownMenu>
										</div>
									</div>

									{jamKegiatanMessage && (
										<p className="text-red-500 font-medium text-xs mt-3 px-3">
											{jamKegiatanMessage}
										</p>
									)}

									<div className="flex flex-col relative mt-5">
										<textarea
											onChange={handleChange}
											name="desc"
											id="desc"
											className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
											placeholder="desc"
										></textarea>
										<label
											htmlFor="desc"
											className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
										>
											Deskripsi Kegiatan
										</label>
									</div>

									{deskripsiKegiatanMessage && (
										<p className="text-red-500 font-medium text-xs mt-3 px-3">
											{deskripsiKegiatanMessage}
										</p>
									)}
								</div>
							</div>

							<div className="mt-6 w-full md:flex md:gap-4">
								<Button
									disabled={load}
									type="submit"
									className="w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
								>
									{!load ? (
										<>+ Tambahkan</>
									) : (
										<>
											<Loading /> Menambahkan ...
										</>
									)}
								</Button>
								<Button
									type="button"
									onClick={closeModal}
									className="mt-4 md:mt-0 w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
								>
									Batal
								</Button>
							</div>
						</form>
					</HiddenToVisible>
				</FormModalAnimate>
			</div>
		</div>
	);
}
