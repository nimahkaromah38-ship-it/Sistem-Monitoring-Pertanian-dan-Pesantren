'use client';

import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useModalState } from '@/lib/zustand';
import { Upload, CircleX, Wheat, DollarSign, FileIcon, X } from 'lucide-react';
import * as React from 'react';
import type { ErrMessChange } from '@/types';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import Loading from '@/components/loading';
import { formatDate } from '@/services/time';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import FormModalAnimate from '@/components/framer/FormModal';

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
	const [errMessage, setErrorMessage] = React.useState<string | null>(null);
	const [errMessage2, setErrorMessage2] = React.useState<string | null>(null);
	const [logistikType, setLogistikType] = React.useState<string>('');
	const [fileLampiran, setFileLampiran] = React.useState<File | null>(null);
	const base64Lampiran = React.useRef<string | null>(null);
	const fileInputRef = React.useRef<HTMLInputElement | null>(null);
	const [width, setWidth] = React.useState<number>(0);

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

	const HandleSubmitReport = React.useCallback(
		async (e: React.FormEvent) => {
			e.preventDefault();
			const data = new FormData((e as any).currentTarget);
			const formData = Object.fromEntries(data.entries());

			for (const [key, value] of Object.entries(formData)) {
				setErrMessChange((prev) => ({
					...prev,
					[key]:
						value === '' || (value as unknown as File)?.name === ''
							? 'Kolom ini tidak boleh kosong'
							: null,
				}));
				if (
					(key !== 'keterangan_laporan' && value === '') ||
					(key === 'lampiran_laporan' &&
						(value as unknown as File)?.name === '')
				) {
					return;
				}
			}

			formData['lampiran_laporan'] = base64Lampiran.current as string;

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
					type: 'penjualan',
				}),
				cache: 'no-store',
			});

			if (res.status !== 200) {
				setErrorMessage2('Gagal mengirim laporan');
				setDisabled(false);
				setLoading(false);
				return;
			} else {
				toast({
					title: 'Laporan Berhasil Dikirim',
					description: '',
				});
				router.back();
				setDisabled(false);
				setLoading(false);
			}
		},
		[setErrMessChange]
	);

	const handleRemoveFile = () => {
		setFileLampiran(null);
		base64Lampiran.current = null;
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();

		router.back();

		setIsOpen(false);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			setFileLampiran(file as unknown as File);
			const reader = new FileReader();
			reader.onload = () => {
				base64Lampiran.current = reader.result as string;
			};
			reader.readAsDataURL(file);
		}
	};
	return (
		<div className="max-h-screen md:max-h-none backdrop-blur-[1px] absolute inset-0 bg-zinc-500/[0.3] flex justify-center md:p-4 overflow-y-auto">
			<div className="w-full max-h-screen flex justify-center items-center md:p-4">
				<FormModalAnimate
					drag={width >= 768}
					className="border-t bg-zinc-100 md:rounded-lg md:border-2 border-zinc-200 w-full h-full overflow-y-auto md:h-fit md:max-w-5xl"
				>
					<HiddenToVisible
						IsClassName="w-full flex flex-col p-5 items-center justify-center"
						delay={1.3}
					>
						<div className="bg-[#0095b2]/[0.1] text-[#0095b2] p-2 rounded-full mt-5">
							<DollarSign width={40} height={40} />
						</div>
						<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
							Laporan Penjualan
						</h1>

						{errMessage && (
							<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
								<CircleX width={22} height={22} /> {errMessage}
							</p>
						)}
						<form
							id="penjualan_form"
							onSubmit={HandleSubmitReport}
							className="mt-4 w-full flex flex-col max-w-5xl p-2 lg:p-5"
						>
							<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
								<div className="flex flex-col">
									<label
										htmlFor="tanggal_pelaporan"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Tanggal
									</label>
									<div className="relative flex items-center">
										<Input
											id="tanggal_pelaporan"
											name="tanggal_pelaporan"
											type="date"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'tanggal_pelaporan' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'tanggal_pelaporan' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="pelapor"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Pelapor
									</label>
									<div className="relative flex items-center">
										<Input
											id="pelapor"
											name="pelapor"
											type="text"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'pelapor' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'pelapor' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="jenis_penjualan"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Jenis Penjualan
									</label>
									<Select name="jenis_penjualan">
										<SelectTrigger className="w-full mt-1">
											<SelectValue placeholder="Pilih Jenis Penjualan" />
										</SelectTrigger>
										<SelectContent className="text-zinc-800 font-medium">
											<SelectGroup>
												<SelectLabel>
													Jenis Penjualan
												</SelectLabel>
												<SelectItem value="hasil_kebun">
													Hasil Kebun
												</SelectItem>
												<SelectItem value="wirausaha">
													Wirausaha
												</SelectItem>
											</SelectGroup>
										</SelectContent>
									</Select>
									{errMessChange[
										'jenis_penjualan' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'jenis_penjualan' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="tujuan_laporan"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Tujuan Pelaporan
									</label>
									<Select name="tujuan_laporan">
										<SelectTrigger className="w-full mt-1">
											<SelectValue placeholder="Tujuan Pelaporan" />
										</SelectTrigger>
										<SelectContent className="text-zinc-800 font-medium">
											<SelectGroup>
												<SelectLabel>
													Tujuan Pelaporan
												</SelectLabel>
												<SelectItem value="dosen">
													Dosen
												</SelectItem>
												<SelectItem value="guru">
													Guru
												</SelectItem>
											</SelectGroup>
										</SelectContent>
									</Select>
									{errMessChange[
										'tujuan_laporan' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'tujuan_laporan' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="jumlah_penjualan"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Jumlah Hasil Penjualan (Rp)
									</label>
									<div className="relative flex items-center">
										<Input
											id="jumlah_penjualan"
											name="jumlah_penjualan"
											type="number"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'jumlah_penjualan' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'jumlah_penjualan' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label className="text-zinc-600 font-semibold tracking-tight text-sm">
										Unggah Lampiran
									</label>

									{fileLampiran ? (
										<div className="mt-1 w-full rounded-md text-teal-600 border border-teal-600 p-1.5 text-center font-normal text-sm flex items-center justify-center gap-2">
											<FileIcon width={16} />
											<p className="flex-grow">
												{fileLampiran.name.length > 25
													? fileLampiran.name.slice(
															0,
															25
													  ) + '...'
													: fileLampiran.name}
											</p>
											<Button
												type="button"
												onClick={handleRemoveFile}
												className="w-fit h-fit p-0 bg-transparent border-none hover:bg-transparent focus:bg-transparent focus:ring-0 shadow-none text-zinc-800"
											>
												<X width={16} />
											</Button>
										</div>
									) : (
										<>
											<label
												htmlFor="lampiran_laporan"
												className="cursor-pointer mt-1 w-full rounded-md bg-teal-600 text-white p-1.5 text-center font-normal text-sm flex items-center justify-center gap-2"
											>
												<FileIcon width={16} />
												<Upload width={16} /> Unggah
												Lampiran
											</label>
										</>
									)}
									<Input
										ref={fileInputRef}
										onChange={handleFileChange}
										id="lampiran_laporan"
										name="lampiran_laporan"
										type="file"
										className="hidden mt-1 text-zinc-800 font-medium"
									/>
									{errMessChange[
										'lampiran_laporan' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'lampiran_laporan' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col sm:col-span-2 md:col-span-3">
									<label
										htmlFor="keterangan_laporan"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Keterangan
									</label>
									<div className="relative flex items-center mt-1">
										<textarea
											name="keterangan_laporan"
											id="keterangan_laporan"
											className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
											placeholder="keterangan_laporan"
										></textarea>
									</div>
								</div>
								<div className="md:flex gap-3 mt-2 sm:col-span-2 md:col-span-3">
									<Button
										disabled={disabled}
										type="submit"
										className="sm:col-span-2 md:col-span-3 w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
									>
										{loading ? (
											<>
												<Loading />
												Melaporkan...
											</>
										) : (
											<>
												<Upload />
												Laporkan
											</>
										)}
									</Button>
									<Button
										type="button"
										onClick={closeModal}
										className="mt-3 md:mt-0 w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
									>
										Tutup
									</Button>
								</div>
							</div>
						</form>
					</HiddenToVisible>
				</FormModalAnimate>
			</div>
		</div>
	);
}

export const dynamic = 'force-dynamic';
