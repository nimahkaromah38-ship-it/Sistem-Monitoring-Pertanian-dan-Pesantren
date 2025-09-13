'use client';

import { useSession } from 'next-auth/react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { CircleX, Highlighter } from 'lucide-react';
import HiddenToVisible from '@/components/framer/hiddenToVisible';

import FormModalAnimate from '@/components/framer/FormModal';
import Loading from '@/components/loading';
import { useModalState, useScheduleInfoState } from '@/lib/zustand';
import * as React from 'react';
import type { Attendance, Santri, ScheduleInfo } from '@/types';
import { formatTanggal } from '@/services/time';
import { useHMState } from '@/lib/zustand';

export default function Modal() {
	const { setIsOpen } = useModalState();
	const { data: session } = useSession();
	const { toast } = useToast();
	const [width, setWidth] = React.useState<number>(0);
	const [errorMessage, setErrorMessage] = React.useState<null | string>(null);
	const [load, setLoad] = React.useState<boolean>(false);
	const [disabled, setDisabled] = React.useState<boolean>(true);
	const [santri, setSantri] = React.useState<Santri[] | null>(null);
	const { hm, setHM } = useHMState();
	const { scheduleInfo, setScheduleInfo } = useScheduleInfoState();
	const [history, setHistory] = React.useState<Attendance[] | null>(null);
	const router = useRouter();
	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		setIsOpen(false);
		setHM(null);
		setScheduleInfo(null);
		router.back();
	};

	const fetchSantri = React.useCallback(async () => {
		if (!hm) return;
		const today = new Date(Date.now());
		const startTime = new Date(
			Date.UTC(
				today.getUTCFullYear(),
				today.getUTCMonth(),
				today.getUTCDate(),
				+hm.split(' - ')?.[0]?.split('.')?.[0],
				+hm.split(' - ')?.[0]?.split('.')?.[1],
				0,
				0
			)
		);

		const endTime = new Date(
			Date.UTC(
				today.getUTCFullYear(),
				today.getUTCMonth(),
				today.getUTCDate(),
				+hm.split(' - ')?.[1]?.split('.')?.[0],
				+hm.split(' - ')?.[1]?.split('.')?.[1],
				59,
				999
			)
		);
		try {
			const res = await fetch('/api/jadwal/absensi/get', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					startTime: startTime.toISOString(),
					endTime: endTime.toISOString(),
				}),
			});
			if (res.ok) {
				const data = await res.json();
				const dataAbsensi = data.data;
				if (dataAbsensi.length === 0) {
					const history = await fetch(
						'/api/jadwal/absensi/get_history',
						{
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify({
								startTime: startTime.toISOString(),
								endTime: endTime.toISOString(),
							}),
						}
					);

					const historyResult = await history.json();

					setHistory(historyResult.data);
				}
				setSantri(data.data);
				setDisabled(false);
			} else {
				setErrorMessage('Gagal memuat data santri');
				setSantri(null);
			}
		} catch (e) {}
	}, [setSantri]);

	React.useEffect(() => {
		if (santri) return;
		fetchSantri();
	}, [santri]);

	const location = (session?.user as Santri)?.location;

	const hours: Array<string> = [];
	const minutes: Array<string> = [];
	for (let i = 0; i < 24; i++) {
		hours.push(String(i).padStart(2, '0'));
	}
	for (let i = 0; i < 60; i++) {
		minutes.push(String(i).padStart(2, '0'));
	}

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

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!santri) return;
		if (!hm) return;
		try {
			setLoad(true);
			setDisabled(true);

			const dateNow = new Date(Date.now());
			const date = new Date(
				dateNow.getFullYear(),
				dateNow.getMonth(),
				dateNow.getDate(),
				+hm.split(' - ')?.[0]?.split('.')?.[0],
				+hm.split(' - ')?.[0]?.split('.')?.[1] + 1,
				0,
				0
			).toISOString();
			const res = await fetch('/api/attendance/add_multiple', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					data: santri,
					scheduleInfo,
					date,
				}),
			});
			if (res?.ok) {
				const data = await res.json();
				if (data.error) {
					setErrorMessage(data.error);
					setDisabled(false);
					setLoad(false);
					return;
				}
				toast({
					title: 'Berhasil absen',
					description: formatTanggal(new Date(Date.now())),
				});
				setIsOpen(false);
				setHM(null);
				setDisabled(false);
				setLoad(false);
				router.back();
			} else {
				setErrorMessage('Gagal absen');
				setDisabled(false);
				setLoad(false);
			}
		} catch (e) {
			if (typeof e === 'string') {
				setErrorMessage(e);
			} else {
				setErrorMessage('Gagal absen');
			}
		}
	};

	React.useEffect(() => {
		if (santri && santri.length === 0) {
			setDisabled(true);
		}
	}, [santri]);

	const color = (status: string) => {
		switch (status) {
			case 'hadir':
				return 'text-[#0095b2]';
			case 'izin':
				return 'text-yellow-500';
			case 'absen':
				return 'text-red-500';
			case 'sakit':
				return 'text-yellow-500';
		}
	};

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
						<div className="bg-red-500/[0.1] text-red-500 p-2 mt-3 rounded-full">
							<Highlighter width={40} height={40} />
						</div>
						<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
							Absen
						</h1>
						{santri && santri?.length > 0 ? (
							<p className="text-xs md:text-sm text-zinc-500">
								Data absensi santri yang tidak hadir
							</p>
						) : (
							<p className="text-xs md:text-sm text-zinc-500 font-bold">
								History Absensi
							</p>
						)}

						{errorMessage && (
							<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
								<CircleX width={22} height={22} />{' '}
								{errorMessage}
							</p>
						)}

						<form
							noValidate
							className="w-full flex flex-col p-2 lg:p-5"
							onSubmit={handleSubmit}
						>
							<div className="w-full flex flex-col gap-3 max-h-96 overflow-y-auto">
								{santri &&
									santri?.length > 0 &&
									santri?.map((item, index) => (
										<div
											key={index}
											className="w-full flex gap-2 bg-red-500/[0.1] rounded-md p-2"
										>
											<div className="w-1/2 flex flex-col gap-1">
												<p className="text-xs font-black text-red-500">
													{item.full_name}
												</p>
												<p className="text-xs text-zinc-500">
													{item.nomor_induk}
												</p>
											</div>
										</div>
									))}
								{santri && santri?.length === 0 && (
									<div className="flex flex-col gap-3">
										{history?.map((item, index) => (
											<div
												key={index}
												className="w-full justify-between flex gap-2 bg-zinc-50 rounded-md p-2"
											>
												<div className="w-1/2 flex flex-col gap-1">
													<p className="text-xs font-black text-zinc-500">
														{
															(
																item.santri as Santri
															)?.full_name
														}
													</p>
													<p className="text-xs text-zinc-500">
														{
															(
																item.santri as Santri
															)?.nomor_induk
														}
													</p>
												</div>
												<p
													className={`${color(
														item.status_absen
													)} text-sm font-bold`}
												>
													{item.status_absen
														.charAt(0)
														.toUpperCase() +
														item.status_absen.slice(
															1
														)}
												</p>
											</div>
										))}
									</div>
								)}
								{!santri && (
									<div className="flex items-center gap-2 text-red-500 text-sm font-semibold  justify-center w-full">
										<Loading color="fill-red-500" />{' '}
										Memuat...
									</div>
								)}
							</div>
							<div className="mt-6 w-full md:flex md:gap-4">
								<Button
									disabled={disabled}
									type="submit"
									className="w-full md:w-1/2 flex justify-center items-center gap-2 bg-red-500 hover:bg-red-500/[0.8]"
								>
									{!load ? (
										<>
											<Highlighter /> Absen
										</>
									) : (
										<>
											<Loading /> Mengabsen...
										</>
									)}
								</Button>
								<Button
									type="button"
									onClick={closeModal}
									className="mt-4 md:mt-0 md:w-1/2 w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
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
