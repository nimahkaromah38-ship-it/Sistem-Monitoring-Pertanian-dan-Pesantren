'use client';

import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useModalState } from '@/lib/zustand';
import { Upload, CircleX, Wheat } from 'lucide-react';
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

	const HandleSubmitPengajuan = React.useCallback(
		async (e: React.FormEvent) => {
			e.preventDefault();
			const data = new FormData((e as any).currentTarget);
			const formData = Object.fromEntries(data.entries());

			for (const [key, value] of Object.entries(formData)) {
				setErrMessChange((prev) => ({
					...prev,
					[key]: value === '' ? 'Kolom ini tidak boleh kosong' : null,
				}));
				if (key !== 'keterangan' && value === '') return;
			}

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
					type: 'pengajuan',
				}),
				cache: 'no-store',
			});

			if (res.status !== 200) {
				setErrorMessage('Gagal mengirim pengajuan');
				setDisabled(false);
				setLoading(false);
				return;
			} else {
				router.back(); // fallback aman

				toast({
					title: 'Laporan Berhasil Dikirim',
					description: '',
				});
				setIsOpen(false);
				setDisabled(false);
				setLoading(false);
			}
		},
		[setErrMessChange, session?.user?.sub_role, toast, router]
	);

	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		router.back();
		// router.push('/dashboard/pengurus/laporan');

		setIsOpen(false);
	};

	const handleLogistikTypeChange = (e: string) => {
		switch (e) {
			case 'uang_makan':
			case 'token_listrik':
				setLogistikType('(Rp)');
				break;
			case 'beras':
				setLogistikType('(Kg)');
				break;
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
							<Wheat width={40} height={40} />
						</div>
						<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
							Pengajuan Logistik
						</h1>

						{errMessage && (
							<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
								<CircleX width={22} height={22} /> {errMessage}
							</p>
						)}
						<form
							id="pengajuan_form"
							onSubmit={HandleSubmitPengajuan}
							className="mt-4 w-full flex flex-col max-w-5xl p-2 lg:p-5"
						>
							{errMessage && (
								<p
									className={`text-red-500 text-sm font-semibold mt-2 mb-4 px-3`}
								>
									{errMessage}
								</p>
							)}
							{errMessage2 && (
								<p
									className={`text-red-500 text-sm font-semibold mt-2 mb-4 px-3`}
								>
									{errMessage2}
								</p>
							)}
							<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
								<div className="flex flex-col">
									<label
										htmlFor="tanggal"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Tanggal
									</label>
									<div className="relative flex items-center">
										<Input
											id="tanggal"
											name="tanggal"
											type="date"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'tanggal' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'tanggal' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>

								<div className="flex flex-col">
									<label
										htmlFor="pengaju"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Yang Mengajukan
									</label>
									<div className="relative flex items-center">
										<Input
											id="pengaju"
											name="pengaju"
											type="text"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'pengaju' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'pengaju' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="tipe_logistik"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Tipe Logistik
									</label>
									<Select
										name="logistik"
										onValueChange={handleLogistikTypeChange}
									>
										<SelectTrigger className="w-full mt-1">
											<SelectValue placeholder="Pilih Tipe Logistik" />
										</SelectTrigger>
										<SelectContent className="text-zinc-800 font-medium">
											<SelectGroup>
												<SelectLabel>
													Tipe Logistik
												</SelectLabel>
												<SelectItem value="uang_makan">
													Uang Makan
												</SelectItem>
												<SelectItem value="beras">
													Beras
												</SelectItem>
												<SelectItem value="token_listrik">
													Token Listrik
												</SelectItem>
											</SelectGroup>
										</SelectContent>
									</Select>
									{errMessChange[
										'logistik' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'logistik' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="tujuan"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Tujuan Pengajuan
									</label>
									<Select name="tujuan">
										<SelectTrigger className="w-full mt-1">
											<SelectValue placeholder="Tujuan Pengajuan" />
										</SelectTrigger>
										<SelectContent className="text-zinc-800 font-medium">
											<SelectGroup>
												<SelectLabel>
													Tujuan Pengajuan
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
										'tujuan' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'tujuan' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>
								<div className="flex flex-col">
									<label
										htmlFor="jumlah"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Jumlah {logistikType}
									</label>
									<div className="relative flex items-center">
										<Input
											id="jumlah"
											name="jumlah"
											type="number"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'jumlah' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'jumlah' as keyof ErrMessChange
												]
											}
										</label>
									)}
								</div>

								<div className="flex flex-col">
									<label
										htmlFor="tenggat"
										className="text-zinc-600 font-semibold tracking-tight text-sm"
									>
										Tenggat Waktu Penerimaan
									</label>
									<div className="relative flex items-center">
										<Input
											id="tenggat"
											name="tenggat"
											type="date"
											className="mt-1 text-zinc-800 font-medium"
										/>
									</div>
									{errMessChange[
										'tenggat' as keyof ErrMessChange
									] && (
										<label className="text-red-500 tracking-tight text-xs mt-1">
											{
												errMessChange[
													'tenggat' as keyof ErrMessChange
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
										Keterangan
									</label>
									<div className="relative flex items-center mt-1">
										<textarea
											name="keterangan"
											id="keterangan"
											className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
											placeholder="keterangan"
										></textarea>
									</div>
								</div>

								<div className="md:flex gap-3 mt-2 sm:col-span-2 md:col-span-3">
									<Button
										disabled={disabled}
										type="submit"
										className="w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
									>
										{loading ? (
											<>
												<Loading />
												Mengajukan...
											</>
										) : (
											<>
												<Upload />
												Ajukan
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
