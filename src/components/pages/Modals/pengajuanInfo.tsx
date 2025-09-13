'use client';

import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatTanggal } from '@/services/time';
import {
	CircleX,
	Info,
	Newspaper,
	User,
	Calendar,
	List,
	Wheat,
	MapPin,
} from 'lucide-react';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import FormModalAnimate from '@/components/framer/FormModal';
import { useModalState, usePengajuanInfoState } from '@/lib/zustand';
import { useToast } from '@/hooks/use-toast';
import * as React from 'react';
import { useSession } from 'next-auth/react';
import { useNotificationsState } from '@/lib/zustand';
import Loading from '@/components/loading';

export default function Modal() {
	const { setIsOpen } = useModalState();
	const [errorMessage, setErrorMessage] = React.useState<null | string>(null);
	const [width, setWidth] = React.useState<number>(0);
	const { data: session } = useSession();
	const { toast } = useToast();
	const { notificationsInfo, setNotificationsInfo } = useNotificationsState();
	const [loading, setLoading] = React.useState<'terima' | 'tolak' | null>(
		null
	);
	const { pengajuanInfo, setPengajuanInfo } = usePengajuanInfoState();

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
	};

	const verifylaporan = React.useCallback(
		async (e: React.MouseEvent<HTMLButtonElement>) => {
			e.preventDefault();
			if (session?.user?.role !== 'admin' || notificationsInfo === null)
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
				const res = await fetch('/api/laporan/verify', {
					method: 'PATCH',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						_id: pengajuanInfo?._id,
						status,
						notif_id: notificationsInfo._id,
						type: 'pengajuan',
					}),
				});
				if (res?.ok) {
					toast({
						title: 'Berhasil Memverifikasi Pengajuan.',
						description: formatTanggal(new Date(Date.now())),
					});
					setIsOpen(false);
					setPengajuanInfo(null);
					setNotificationsInfo(null);

					router.back();
				}
			} catch (error) {
				setErrorMessage(
					'Gagal memverifikasi Pengajuan, silahkan coba lagi.'
				);
			}
		},
		[
			setIsOpen,
			setPengajuanInfo,
			setNotificationsInfo,
			toast,
			setErrorMessage,
			setLoading,
		]
	);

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
							Informasi Pengajuan
						</h1>
						{session?.user?.role !== 'admin' && (
							<p className="px-2 text-center text-xs md:text-sm text-zinc-500">
								Status: {pengajuanInfo?.status}
							</p>
						)}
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
										Yang Mengajukan
									</label>
									<div className="relative flex items-center">
										<User
											width={18}
											height={18}
											className="absolute left-3 text-zinc-800"
										/>
										<Input
											type="text"
											readOnly
											value={pengajuanInfo?.pengaju || ''}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Pengajuan dari santri
									</label>
								</div>
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Lokasi Asrama
									</label>
									<div className="relative flex items-center">
										<MapPin
											width={18}
											height={18}
											className="absolute left-3 text-zinc-800"
										/>
										<Input
											type="text"
											readOnly
											value={
												pengajuanInfo?.location || ''
											}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Lokasi Asrama yang mengajukan logistik
									</label>
								</div>
							</div>

							<div className="flex flex-col sm:flex-row gap-2 items-center">
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Tanggal
									</label>
									<div className="relative flex items-center">
										<Calendar
											width={18}
											height={18}
											className="absolute left-3 text-zinc-800"
										/>
										<Input
											type="text"
											readOnly
											value={pengajuanInfo?.tanggal || ''}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Tanggal pengajuan
									</label>
								</div>
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Tenggat Pengajuan
									</label>
									<div className="relative flex items-center">
										<Calendar
											width={18}
											height={18}
											className="absolute left-3 text-zinc-800"
										/>
										<Input
											type="text"
											readOnly
											value={pengajuanInfo?.tenggat || ''}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Tenggat Waktu Pengajuan
									</label>
								</div>
							</div>

							<div className="flex flex-col sm:flex-row gap-2 items-center">
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Tipe Logistik
									</label>
									<div className="relative flex items-center">
										<Wheat
											width={18}
											height={18}
											className="absolute left-3 text-zinc-800"
										/>
										<Input
											type="text"
											readOnly
											value={pengajuanInfo?.type || ''}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Tipe logistik yang diajukan.
									</label>
								</div>
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Jumlah{' '}
										{pengajuanInfo?.type === 'beras'
											? 'Kg'
											: 'Rp'}
									</label>
									<div className="relative flex items-center">
										<List
											width={18}
											height={18}
											className="absolute left-3 text-zinc-800"
										/>
										<Input
											type="text"
											readOnly
											value={pengajuanInfo?.jumlah || ''}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Jumlah yang diajukan
									</label>
								</div>
							</div>

							<div className="w-full mt-4 flex flex-col">
								<label className="flex items-center gap-2 text-zinc-600 font-semibold tracking-tight text-sm">
									<Newspaper
										width={18}
										height={18}
										className="text-[#0095b2] left-3"
									/>
									Keterangan Pengajuan
								</label>
								<div className="relative flex">
									<textarea
										readOnly
										value={pengajuanInfo?.keterangan || ''}
										className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-16 mt-1 font-medium"
									/>
								</div>

								<label className="text-zinc-500 mb-4 tracking-tight text-xs mt-1">
									Keterangan Pengajuan
								</label>
							</div>
						</div>

						<div className="w-full flex flex-col px-2 lg:px-5 mt-4 mb-3">
							<div className="flex gap-3 flex-col">
								{session?.user?.role === 'admin' && (
									<div className="md:flex gap-3">
										<Button
											name="terima"
											type="button"
											onClick={verifylaporan}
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
											onClick={verifylaporan}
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
