'use client';

import NextImage from 'next/image';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
	useModalState,
	usePengajuanInfoState,
	usePenjualanInfoState,
} from '@/lib/zustand';
import { Skeleton } from '@/components/ui/skeleton';
import {
	FileSpreadsheet,
	Plus,
	ChevronDown,
	Wheat,
	DollarSign,
} from 'lucide-react';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Link from 'next/link';
import * as React from 'react';
import type { Pengajuan, Penjualan } from '@/types';
import { usePathname, useRouter } from 'next/navigation';

export default function BiodataSantri() {
	const { isOpen, setIsOpen } = useModalState();
	const { toast } = useToast();
	const router = useRouter();
	const [dataPengajuan, setDataPengajuan] = React.useState<
		Pengajuan[] | null
	>(null);
	const [dataPenjualan, setDataPenjualan] = React.useState<
		Penjualan[] | null
	>(null);
	const { pengajuanInfo, setPengajuanInfo } = usePengajuanInfoState();
	const { penjualanInfo, setPenjualanInfo } = usePenjualanInfoState();

	const path = usePathname();

	const fetchDataPengajuan = async () => {
		const response: Response = await fetch(`/api/laporan/get_by_loc`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				type: 'pengajuan',
			}),
		});
		if (response.ok) {
			const data = await response.json();
			setDataPengajuan(data.data.reverse());
		} else {
			toast({
				title: 'Error',
				description: 'Gagal mengambil data pengajuan',
				variant: 'destructive',
			});
		}
	};

	const fetchDataPenjualan = async () => {
		const response: Response = await fetch(`/api/laporan/get_by_loc`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				type: 'penjualan',
			}),
		});
		if (response.ok) {
			const data = await response.json();
			setDataPenjualan(data.data.reverse());
		} else {
			toast({
				title: 'Error',
				description: 'Gagal mengambil data penjualan',
				variant: 'destructive',
			});
		}
	};

	const pengajuanType = (type: string) => {
		switch (type) {
			case 'token_listrik':
				return 'Token Listrik';
			case 'beras':
				return 'Beras';
			case 'uang_makan':
				return 'Uang Makan';
		}
	};

	const penjualanType = (type: string) => {
		switch (type) {
			case 'hasil_kebun':
				return 'Hasil Kebun';
			case 'wirausaha':
				return 'Wirausaha';
		}
	};

	const statusColor = (status: string) => {
		switch (status) {
			case 'Diterima':
				return '[#0095b2]';
			case 'Ditolak':
				return 'red-500';
			case 'pending':
				return 'amber-500';
		}
	};

	React.useEffect(() => {
		fetchDataPengajuan();
	}, [path]);

	return (
		<div
			className={`py-3.5 flex flex-col w-full flex-grow ${
				isOpen ? 'max-h-screen overflow-y-hidden' : ''
			}`}
		>
			<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
				<FileSpreadsheet
					width={20}
					height={20}
					className="text-[#0095b2]"
				/>{' '}
				Laporan Pengajuan Logistik dan Penjualan
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Anda bisa mengajukan permintaan logistik dan melaporkan hasil
				penjualan dihalaman ini.
			</p>

			<div className="w-full mt-5">
				<Tabs defaultValue="logistik" className="w-full mt-5">
					<TabsList className="grid w-full grid-cols-2 bg-zinc-100 max-w-md items-center border border-zinc-300">
						<TabsTrigger value="logistik">
							Pengajuan Logistik
						</TabsTrigger>
						<TabsTrigger
							value="penjualan"
							onClick={fetchDataPenjualan}
						>
							Laporan Penjualan
						</TabsTrigger>
					</TabsList>

					<TabsContent value="logistik" asChild>
						<div className="w-full flex flex-col gap-3 items-start">
							<Link
								href="/dashboard/pengurus/laporan/form_pengajuan"
								prefetch={true}
								className="mt-4 w-full md:w-auto"
								onClick={() => {
									setIsOpen(true);
								}}
							>
								<Button
									type="button"
									className="bg-[#0095b2] hover:bg-[#0095b2]/80 active:bg-[#0095b2]/80 focus:bg-[#0095b2]/80 w-full flex items-center gap-2"
								>
									<Plus /> Pengajuan Baru
								</Button>
							</Link>

							<div className="w-full flex flex-col gap-2 mt-4">
								{dataPengajuan === null &&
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
													<Skeleton className="w-[15px] h-[15px] rounded-full" />
												</div>
											</div>
										))}
								{dataPengajuan &&
									dataPengajuan.length > 0 &&
									dataPengajuan?.map((pengajuan, i) => (
										<div
											key={i}
											className="w-full bg-zinc-100 px-5 py-3 rounded-md flex gap-4 hover:bg-zinc-200 group"
										>
											<Wheat
												className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
												width={30}
												height={30}
											></Wheat>

											<div className="flex flex-col justify-center flex-grow">
												<h1 className="font-bold text-zinc-700 text-xs">
													{pengajuanType(
														pengajuan.type
													)}
												</h1>
												<p className="text-[0.65rem] text-zinc-500">
													Tanggal Pengajuan :{' '}
													{pengajuan?.tanggal}
												</p>
											</div>
											<div className="flex gap-3 items-center">
												<p
													className={`font-medium px-4 py-1 rounded-full border border-${statusColor(
														pengajuan.status
													)} bg-${statusColor(
														pengajuan.status
													)}/[0.1] text-${statusColor(
														pengajuan.status
													)} text-xs hidden md:flex`}
												>
													{pengajuan.status}
												</p>
												<TooltipProvider>
													<Tooltip>
														<TooltipTrigger asChild>
															<Link
																onClick={() => {
																	setIsOpen(
																		true
																	);
																	setPengajuanInfo(
																		pengajuan
																	);
																	router.push(
																		`/dashboard/pengurus/laporan/detail_pengajuan`
																	);
																}}
																prefetch={true}
																href={`/dashboard/pengurus/laporan/detail_pengajuan`}
																className="hover:bg-zinc-200 active:bg-zinc-200 focus:bg-zinc-200 p-0.5 text-[#0095b2] border-2 border-[#0095b2] bg-transparent rounded-full"
															>
																<ChevronDown
																	width={18}
																	height={18}
																/>
															</Link>
														</TooltipTrigger>
														<TooltipContent>
															<p>
																Detail Pengajuan
															</p>
														</TooltipContent>
													</Tooltip>
												</TooltipProvider>
											</div>
										</div>
									))}
								{dataPengajuan &&
									dataPengajuan.length === 0 && (
										<div className="w-full flex p-8 bg-zinc-100 rounded-md justify-center flex-col items-center">
											<NextImage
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
					</TabsContent>
					<TabsContent value="penjualan">
						<div className="w-full flex flex-col gap-3 items-start">
							<Link
								href="/dashboard/pengurus/laporan/form_penjualan"
								prefetch={true}
								className="mt-4 w-full md:w-auto"
								onClick={() => {
									setIsOpen(true);
								}}
							>
								<Button
									type="button"
									className="bg-[#0095b2] hover:bg-[#0095b2]/80 active:bg-[#0095b2]/80 focus:bg-[#0095b2]/80 w-full flex items-center gap-2"
								>
									<Plus /> Laporan Penjualan Baru
								</Button>
							</Link>

							<div className="w-full flex flex-col gap-2 mt-4">
								{dataPenjualan === null &&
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
													<Skeleton className="w-[15px] h-[15px] rounded-full" />
												</div>
											</div>
										))}
								{dataPenjualan &&
									dataPenjualan.length > 0 &&
									dataPenjualan?.map((penjualan, i) => (
										<div
											key={i}
											className="w-full bg-zinc-100 px-5 py-3 rounded-md flex gap-4 hover:bg-zinc-200 group"
										>
											<DollarSign
												className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
												width={30}
												height={30}
											></DollarSign>

											<div className="flex flex-col justify-center flex-grow">
												<h1 className="font-bold text-zinc-700 text-xs">
													{penjualanType(
														penjualan.jenis_penjualan
													)}
												</h1>
												<p className="text-[0.65rem] text-zinc-500">
													Tanggal Penjualan :{' '}
													{
														penjualan?.tanggal_pelaporan
													}
												</p>
											</div>
											<div className="flex gap-3 items-center">
												<p
													className={`font-medium px-4 py-1 rounded-full border border-${statusColor(
														penjualan.status
													)} bg-${statusColor(
														penjualan.status
													)}/[0.1] text-${statusColor(
														penjualan.status
													)} text-xs hidden md:flex`}
												>
													{penjualan.status}
												</p>
												<TooltipProvider>
													<Tooltip>
														<TooltipTrigger asChild>
															<Link
																onClick={() => {
																	setIsOpen(
																		true
																	);
																	setPenjualanInfo(
																		penjualan
																	);
																}}
																prefetch={true}
																href={`/dashboard/pengurus/laporan/detail_penjualan`}
																className="hover:bg-zinc-200 active:bg-zinc-200 focus:bg-zinc-200 p-0.5 text-[#0095b2] border-2 border-[#0095b2] bg-transparent rounded-full"
															>
																<ChevronDown
																	width={18}
																	height={18}
																/>
															</Link>
														</TooltipTrigger>
														<TooltipContent>
															<p>
																Detail Penjualan
															</p>
														</TooltipContent>
													</Tooltip>
												</TooltipProvider>
											</div>
										</div>
									))}
								{dataPenjualan &&
									dataPenjualan.length === 0 && (
										<div className="w-full flex p-8 bg-zinc-100 rounded-md justify-center flex-col items-center">
											<NextImage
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
					</TabsContent>
				</Tabs>
			</div>
		</div>
	);
}
