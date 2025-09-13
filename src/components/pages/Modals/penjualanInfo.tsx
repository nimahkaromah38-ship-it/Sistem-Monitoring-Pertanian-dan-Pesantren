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
	Download,
} from 'lucide-react';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import FormModalAnimate from '@/components/framer/FormModal';
import { useModalState, usePenjualanInfoState } from '@/lib/zustand';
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
	const [loading, setLoading] = React.useState<
		'terima' | 'tolak' | 'download' | null
	>(null);
	const { penjualanInfo, setPenjualanInfo } = usePenjualanInfoState();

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
		setPenjualanInfo(null);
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
						_id: penjualanInfo?._id,
						status,
						notif_id: notificationsInfo._id,
						type: 'penjualan',
					}),
				});
				if (res?.ok) {
					toast({
						title: 'Berhasil Memverifikasi Laporan Penjualan.',
						description: formatTanggal(new Date(Date.now())),
					});
					setIsOpen(false);
					setPenjualanInfo(null);
					setNotificationsInfo(null);
					router.back();
				}
			} catch (error) {
				setErrorMessage(
					'Gagal memverifikasi Laporan Penjualan, silahkan coba lagi.'
				);
			}
		},
		[
			setIsOpen,
			setPenjualanInfo,
			setNotificationsInfo,
			toast,
			setErrorMessage,
			setLoading,
		]
	);

	const handleDownload = (
		e: React.MouseEvent<HTMLButtonElement>,
		base64: string
	) => {
		setLoading('download');
		const arr = base64.split(',');
		const mimeMatch = arr[0].match(/:(.*?);/);
		const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
		const data = arr[1];

		const byteCharacters = atob(data);
		const byteNumbers = new Array(byteCharacters.length)
			.fill(0)
			.map((_, i) => byteCharacters.charCodeAt(i));
		const byteArray = new Uint8Array(byteNumbers);
		const blob = new Blob([byteArray], { type: mimeType });

		const url = URL.createObjectURL(blob);

		const mimeToExt: Record<string, string> = {
			'application/pdf': 'pdf',
			'image/png': 'png',
			'image/jpeg': 'jpg',
			'text/plain': 'txt',
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
				'xlsx',
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
				'docx',
		};

		const ext = mimeToExt[mimeType] || 'bin';
		const fileName = `lampiran_penjualan.${ext}`;

		const link = document.createElement('a');
		setTimeout(() => {
			setLoading(null);
			link.href = url;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();

			document.body.removeChild(link);
			URL.revokeObjectURL(url);
		}, 2000);
	};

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
							Informasi Penjualan
						</h1>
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
										Yang Melaporkan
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
											value={penjualanInfo?.pelapor || ''}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Yang melaporkan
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
												penjualanInfo?.location || ''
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
											value={
												penjualanInfo?.tanggal_pelaporan ||
												''
											}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Tanggal pelaporan
									</label>
								</div>
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Jenis Penjualan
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
											value={
												penjualanInfo
													? penjualanInfo?.jenis_penjualan ===
													  'hasil_kebun'
														? 'Hasil Kebun'
														: 'Wirausaha'
													: ''
											}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Jenis penjualan yang dilaporkan
									</label>
								</div>
							</div>

							<div className="flex flex-col sm:flex-row gap-2 items-center">
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Jumlah (Rp)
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
											value={
												penjualanInfo?.jumlah_penjualan ||
												''
											}
											className="pl-8 mt-1 text-zinc-800 font-medium"
										/>
									</div>

									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Jumlah hasil Penjualan
									</label>
								</div>
								<div className="w-full sm:w-1/2 flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Lampiran
									</label>
									<div className="relative flex items-center">
										<Button
											type="button"
											onClick={(e) =>
												handleDownload(
													e,
													penjualanInfo?.lampiran_laporan ||
														''
												)
											}
											className="flex items-center gap-2 w-full pl-8 mt-1 font-medium bg-[#0095b2] text-white hover:bg-[#0095b2] hover:text-white active:bg-[#0095b2] active:text-white focus:bg-[#0095b2] focus:text-white"
										>
											{loading === 'download' ? (
												<Loading />
											) : (
												<Download
													width={18}
													height={18}
													className="text-zinc-200"
												/>
											)}
											Download Lampiran
										</Button>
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
									Keterangan Penjualan
								</label>
								<div className="relative flex">
									<textarea
										readOnly
										value={
											penjualanInfo?.keterangan_laporan ||
											''
										}
										className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-16 mt-1 font-medium"
									/>
								</div>

								<label className="text-zinc-500 mb-4 tracking-tight text-xs mt-1">
									Keterangan Penjualan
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
