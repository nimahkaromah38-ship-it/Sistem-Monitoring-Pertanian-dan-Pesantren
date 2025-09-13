'use client';

import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Upload, Newspaper } from 'lucide-react';
import * as React from 'react';
import type { Admin, ErrMessChange } from '@/types';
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

export default function BiodataSantri() {
	const { toast } = useToast();
	const [disabled, setDisabled] = React.useState<boolean>(false);
	const [loading, setLoading] = React.useState<boolean>(false);
	const [errMessChange, setErrMessChange] = React.useState<
		Partial<ErrMessChange>
	>({});
	const [errMessage, setErrorMessage] = React.useState<string | null>(null);
	const { data: session } = useSession();

	const HandleSubmitPengumuman = React.useCallback(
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

			formData['pengumum'] = (session?.user as Admin).full_name;

			setLoading(true);
			setErrorMessage(null);
			setDisabled(true);

			const res = await fetch('/api/pengumuman/submit', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					pengumuman: formData,
					timestamp: formatDate(Date.now().toString()),
				}),
				cache: 'no-store',
			});

			if (res.status !== 200) {
				setErrorMessage('Gagal mengirim pengumuman');
				setDisabled(false);
				setLoading(false);
				return;
			} else {
				toast({
					title: 'Pengumuman Berhasil Dikirim',
					description: '',
				});
				document.location.reload();
				setDisabled(false);
				setLoading(false);
			}
		},
		[setErrMessChange]
	);

	return (
		<div className={`py-3.5 flex flex-col w-full flex-grow`}>
			<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
				<Newspaper width={20} height={20} className="text-[#0095b2]" />{' '}
				Pengumuman
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Anda bisa membuat pengumuman untuk dikirim kepada santri
			</p>

			<div className="w-full mt-5">
				<form
					id="pengajuan_form"
					onSubmit={HandleSubmitPengumuman}
					className="w-full flex flex-col max-w-5xl"
				>
					{errMessage && (
						<p
							className={`text-red-500 text-sm font-semibold mt-2 mb-4 px-3`}
						>
							{errMessage}
						</p>
					)}

					<div className="grid w-full sm:grid-cols-2  gap-3 mt-6">
						<div className="flex flex-col">
							<label
								htmlFor="tanggal"
								className="text-zinc-600 font-semibold tracking-tight text-sm"
							>
								Pengumuman untuk tanggal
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

						{/* <div className="flex flex-col">
							<label
								htmlFor="pengumum"
								className="text-zinc-600 font-semibold tracking-tight text-sm"
							>
								Yang Mengumumkan
							</label>
							<div className="relative flex items-center">
								<Input
									id="pengumum"
									name="pengumum"
									type="text"
									className="mt-1 text-zinc-800 font-medium"
								/>
							</div>
							{errMessChange[
								'pengumum' as keyof ErrMessChange
							] && (
								<label className="text-red-500 tracking-tight text-xs mt-1">
									{
										errMessChange[
											'pengumum' as keyof ErrMessChange
										]
									}
								</label>
							)}
						</div> */}
						<div className="flex flex-col">
							<label
								htmlFor="location"
								className="text-zinc-600 font-semibold tracking-tight text-sm"
							>
								Lokasi Asrama
							</label>
							<Select name="location">
								<SelectTrigger className="w-full mt-1">
									<SelectValue placeholder="Pilih Lokasi Asrama" />
								</SelectTrigger>
								<SelectContent className="text-zinc-800 font-medium">
									<SelectGroup>
										<SelectLabel>
											Pilih Lokasi Asrama
										</SelectLabel>
										<SelectItem value="semua">
											Semua Lokasi
										</SelectItem>
										<SelectItem value="cikarag">
											Cikarag
										</SelectItem>
										<SelectItem value="cilempuyang">
											Cilempuyang
										</SelectItem>
										<SelectItem value="pesahangan">
											Pesahangan
										</SelectItem>
										<SelectItem value="cipetir">
											Cipetir
										</SelectItem>
									</SelectGroup>
								</SelectContent>
							</Select>
							{errMessChange[
								'location' as keyof ErrMessChange
							] && (
								<label className="text-red-500 tracking-tight text-xs mt-1">
									{
										errMessChange[
											'location' as keyof ErrMessChange
										]
									}
								</label>
							)}
						</div>

						<div className="flex flex-col sm:col-span-2 md:col-span-3">
							<label
								htmlFor="isi"
								className="text-zinc-600 font-semibold tracking-tight text-sm"
							>
								Isi Pengumuman
							</label>
							<div className="relative flex items-center mt-1">
								<textarea
									name="isi"
									id="isi"
									className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
									placeholder="isi"
								></textarea>
							</div>
							{errMessChange['isi' as keyof ErrMessChange] && (
								<label className="text-red-500 tracking-tight text-xs mt-1">
									{
										errMessChange[
											'isi' as keyof ErrMessChange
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
									Mengirim...
								</>
							) : (
								<>
									<Upload />
									Kirim
								</>
							)}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}

export const dynamic = 'force-dynamic';
