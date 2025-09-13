'use client';

import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useModalState } from '@/lib/zustand';
import { Upload, FileSpreadsheet, Hand, ChevronDown } from 'lucide-react';
import * as React from 'react';
import type { Santri, ErrMessChange, IzinSantri } from '@/types';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import Loading from '@/components/loading';
import { formatDate } from '@/services/time';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import Link from 'next/link';
import { useIzinInfoState } from '@/lib/zustand';

export default function BiodataSantri() {
	const { isOpen, setIsOpen } = useModalState();
	const { toast } = useToast();
	const router = useRouter();
	const { data: session } = useSession();
	const [disabled, setDisabled] = React.useState<boolean>(false);
	const [loading, setLoading] = React.useState<boolean>(false);
	const [errMessChange, setErrMessChange] = React.useState<
		Partial<ErrMessChange>
	>({});
	const dataRef = React.useRef<IzinSantri[] | null>(null);
	const [data, setData] = React.useState<IzinSantri[] | null>(null);

	const [errMessage, setErrorMessage] = React.useState<string | null>(null);
	const { izinInfo, setIzinInfo } = useIzinInfoState();

	const fetchDataIzin = React.useCallback(async () => {
		if (!session) {
			console.log('no session');
			return false;
		}
		const res = await fetch('/api/izin/get_all_by_ni', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				nomor_induk: (session?.user as Santri)?.nomor_induk,
			}),
			cache: 'no-store',
		});
		if (res.status !== 200) {
			return false;
		} else {
			const result = await res.json();
			console.log(result.data.reverse());
			setData(result.data.reverse());
			dataRef.current = result.data.reverse();
			return true;
		}
	}, [toast, setData, (session?.user as Santri)?.nomor_induk]);

	const HandleFecthData = React.useCallback(
		async (e: React.MouseEvent<HTMLButtonElement>) => {
			e.preventDefault();
			if (dataRef.current) return;

			const res = await fetchDataIzin();
			if (!res) {
				toast({
					title: 'Gagal mendapatkan data',
					description: 'Harap coba lagi',
					variant: 'destructive',
				});
			}
		},
		[fetchDataIzin]
	);

	const HandleSubmitIzin = React.useCallback(
		async (e: React.FormEvent) => {
			e.preventDefault();
			const data = new FormData((e as any).currentTarget);
			const formData = Object.fromEntries(data.entries());

			for (const [key, value] of Object.entries(formData)) {
				setErrMessChange((prev) => ({
					...prev,
					[key]: value === '' ? 'Kolom ini tidak boleh kosong' : null,
				}));
				if (value === '') {
					return;
				}
			}

			formData['loaction'] = (session?.user as Santri)?.location || '';
			formData['nomor_induk'] =
				(String((session?.user as Santri)?.nomor_induk) as string) ||
				'';
			console.log(formData);
			formData['role'] = (session?.user as Santri)?.sub_role || '';

			setLoading(true);
			setErrorMessage(null);
			setDisabled(true);

			const res = await fetch('/api/laporan/submit', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					laporan: formData,
					timestamp: formatDate(Date.now().toString()),
					type: 'izin',
				}),
				cache: 'no-store',
			});

			if (res.status !== 200) {
				setErrorMessage('Gagal mengirim Izin');
				setDisabled(false);
				setLoading(false);
				return;
			} else {
				toast({
					title: 'Izin Berhasil Dikirim',
					description:
						'Silahkan cek notifikasi untuk update izin anda',
				});
				document.location.reload();
				setDisabled(false);
				setLoading(false);
			}
		},
		[setErrMessChange]
	);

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
				Laporan Izin Santri
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Anda bisa mengajukan permintaan izin pulang atau cuti dari
				kegiatan santri kepada penanggung jawab
			</p>

			<div className="w-full mt-5">
				<Tabs defaultValue="form_izin" className="w-full mt-5">
					<TabsList className="grid w-full grid-cols-2 bg-zinc-100 max-w-md items-center border border-zinc-300">
						<TabsTrigger value="form_izin">
							Formulir Izin
						</TabsTrigger>
						<TabsTrigger value="history" onClick={HandleFecthData}>
							History Izin
						</TabsTrigger>
					</TabsList>

					<TabsContent value="form_izin" asChild>
						<form
							id="santrian_form"
							onSubmit={HandleSubmitIzin}
							className="w-full flex flex-col max-w-5xl mt-4"
						>
							{errMessage && (
								<p
									className={`text-red-500 text-sm font-semibold mt-2 mb-4 px-3`}
								>
									{errMessage}
								</p>
							)}

							<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3">
								<div className="flex flex-col">
									<label
										htmlFor="full_name"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Nama Lengkap
									</label>
									<div className="relative flex items-center">
										<Input
											id="full_name"
											name="full_name"
											type="text"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'full_name' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'full_name' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="tanggal_izin"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Tanggal Izin
									</label>
									<div className="relative flex items-center">
										<Input
											id="tanggal_izin"
											name="tanggal_izin"
											type="date"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'tanggal_izin' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'tanggal_izin' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>

								<div className="flex flex-col">
									<label
										htmlFor="to_tanggal"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Sampai Tanggal
									</label>
									<div className="relative flex items-center">
										<Input
											id="to_tanggal"
											name="to_tanggal"
											type="date"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'to_tanggal' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'to_tanggal' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>

								<div className="flex flex-col sm:col-span-2 md:col-span-3">
									<label
										htmlFor="keterangan"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Keterangan Izin
									</label>
									<div className="relative flex items-center mt-1">
										<textarea
											name="keterangan"
											id="keterangan"
											className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
											placeholder="keterangan"
										></textarea>
									</div>
									{errMessChange[
										'keterangan' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'keterangan' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>

								<Button
									disabled={disabled}
									type="submit"
									className="mt-2 sm:col-span-2 md:col-span-3 w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
								>
									{loading ? (
										<>
											<Loading />
											Menyubmit...
										</>
									) : (
										<>
											<Upload />
											Submit
										</>
									)}
								</Button>
							</div>
						</form>
					</TabsContent>
					<TabsContent value="history">
						<div className="w-full flex flex-col gap-2 mt-5">
							{data === null &&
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
							{data &&
								data.length > 0 &&
								data?.map((izin, i) => (
									<div
										key={i}
										className="w-full bg-zinc-100 px-5 py-3 rounded-md flex gap-4 hover:bg-zinc-200 group"
									>
										<Hand
											className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
											width={30}
											height={30}
										></Hand>

										<div className="flex flex-col justify-center flex-grow">
											<h1 className="font-bold text-zinc-700 text-xs">
												Tanggal {izin?.tanggal_izin}
											</h1>
											<p className="text-[0.65rem] text-zinc-500">
												Status Izin : {izin?.status}
											</p>
										</div>
										<div className="flex gap-3 items-center">
											<TooltipProvider>
												<Tooltip>
													<TooltipTrigger asChild>
														<Link
															onClick={() => {
																setIzinInfo(
																	izin
																);
																setIsOpen(true);
															}}
															href={`/dashboard/${session?.user?.sub_role}/laporan/detail`}
															className="p-0.5 text-[#0095b2] border-2 border-[#0095b2] rounded-full"
														>
															<ChevronDown
																width={18}
																height={18}
															/>
														</Link>
													</TooltipTrigger>
													<TooltipContent>
														<p>Detail Izin</p>
													</TooltipContent>
												</Tooltip>
											</TooltipProvider>
										</div>
									</div>
								))}
							{data && data.length === 0 && (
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
					</TabsContent>
				</Tabs>
			</div>
		</div>
	);
}

export const dynamic = 'force-dynamic';
