'use client';

import { signOut, useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Upload, Newspaper, Lock, Eye, EyeOff } from 'lucide-react';
import * as React from 'react';
import type { ErrMessChange } from '@/types';
import { Input } from '@/components/ui/input';
import Loading from '@/components/loading';
import { formatDate } from '@/services/time';
import { PasswordSchema } from '@/lib/zod';
import { set } from 'mongoose';

export default function BiodataSantri() {
	const { toast } = useToast();
	const [disabled, setDisabled] = React.useState<boolean>(false);
	const [loading, setLoading] = React.useState<boolean>(false);
	const [errMessChange, setErrMessChange] = React.useState<
		Partial<ErrMessChange>
	>({});

	const [newPass, setNewPass] = React.useState<string>('');
	const [confirmPass, setConfirmPass] = React.useState<string>('');

	const [errMessage, setErrorMessage] = React.useState<string | null>(null);

	const [showNewPass, showConfirmPass] = [
		React.useRef<HTMLInputElement | null>(null),
		React.useRef<HTMLInputElement | null>(null),
	];

	const [eyeNew, setEyeNew] = React.useState<boolean>(false);
	const [eyeConfirm, setEyeConfirm] = React.useState<boolean>(false);

	const HandlePasswordValidate = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setNewPass(e.target.value);
			const res = PasswordSchema.safeParse(e.target.value);
			if (res.success) {
				setErrMessChange((prev) => ({
					...prev,
					[e.target.name]: null,
				}));
				return;
			}
			setErrMessChange((prev) => ({
				...prev,
				[e.target.name]: res.error.issues[0].message,
			}));
		},
		[setErrMessChange]
	);

	const HandleConfirmPassword = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setConfirmPass(e.target.value);
			if (e.target.value === newPass) {
				setErrMessChange((prev) => ({
					...prev,
					[e.target.name]: null,
				}));
				return;
			}
			setErrMessChange((prev) => ({
				...prev,
				[e.target.name]: 'Password tidak cocok',
			}));
		},
		[setErrMessChange, newPass, setConfirmPass]
	);

	const HandleEditPassword = React.useCallback(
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

			const parse = PasswordSchema.safeParse(formData.new_password);
			if (!parse.success) {
				setErrMessChange((prev) => ({
					...prev,
					new_password: parse.error.issues[0].message,
				}));
				return;
			}

			if (formData.new_password !== formData.confirm_password) {
				setErrMessChange((prev) => ({
					...prev,
					confirm_password: 'Password tidak cocok',
				}));
				return;
			}
			setLoading(true);
			setErrorMessage(null);
			setDisabled(true);

			const res = await fetch('/api/password/update', {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					data: formData,
				}),
				cache: 'no-store',
			});

			if (res.status !== 200) {
				setErrorMessage('Gagal mengganti password');
				setDisabled(false);
				setLoading(false);
				return;
			} else {
				toast({
					title: 'Berhasil mengganti password, silahkan login ulang',
					description: `di ubah pada ${formatDate(
						new Date().toString()
					)}`,
				});

				setDisabled(false);
				setLoading(false);
				signOut();
			}
		},
		[setErrMessChange]
	);

	const TogglePassword = React.useCallback(
		(
			e: React.MouseEvent<HTMLButtonElement>,
			ref: React.RefObject<HTMLInputElement>
		) => {
			if (ref.current === null) return;

			const state =
				ref.current.name === 'new_password' ? setEyeNew : setEyeConfirm;
			state((prev) => !prev);
		},
		[setEyeNew, setEyeConfirm]
	);

	return (
		<div className={`py-3.5 flex flex-col w-full flex-grow`}>
			<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
				<Lock width={20} height={20} className="text-[#0095b2]" />{' '}
				Setelan Password
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Anda bisa mengganti password anda disini.
			</p>

			<div className="w-full mt-5">
				<form
					id="pengajuan_form"
					onSubmit={HandleEditPassword}
					className="w-full flex flex-col max-w-5xl"
				>
					{errMessage && (
						<p
							className={`text-red-500 text-sm font-semibold mt-2 mb-4 px-3`}
						>
							{errMessage}
						</p>
					)}

					<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
						<div className="flex flex-col">
							<label
								htmlFor="old_password"
								className="text-zinc-600 font-semibold tracking-tight text-sm"
							>
								Masukan Password Lama*
							</label>
							<div className="relative flex items-center">
								<Input
									id="old_password"
									name="old_password"
									type="password"
									className="mt-1 text-zinc-800 font-medium"
								/>
							</div>
							{errMessChange[
								'old_password' as keyof ErrMessChange
							] && (
								<label className="text-red-500 tracking-tight text-xs mt-1">
									{
										errMessChange[
											'old_password' as keyof ErrMessChange
										]
									}
								</label>
							)}
						</div>

						<div className="flex flex-col">
							<label
								htmlFor="new_password"
								className="text-zinc-600 font-semibold tracking-tight text-sm"
							>
								Masukan Password Baru**
							</label>
							<div className="relative flex items-center">
								<Input
									ref={showNewPass}
									id="new_password"
									name="new_password"
									onChange={HandlePasswordValidate}
									type={!eyeNew ? 'password' : 'text'}
									className="mt-1 text-zinc-800 font-medium"
								/>
								<Button
									onClick={(e) =>
										TogglePassword(e, showNewPass)
									}
									type="button"
									className="absolute right-0 text-zinc-600 bg-transparent hover:bg-transparent focus:bg-transparent active:bg-transparent shadow-none border-none"
								>
									{!eyeNew ? (
										<Eye width={30} height={30} />
									) : (
										<EyeOff width={30} height={30} />
									)}
								</Button>
							</div>
							{errMessChange[
								'new_password' as keyof ErrMessChange
							] && (
								<label className="text-red-500 tracking-tight text-xs mt-1">
									{
										errMessChange[
											'new_password' as keyof ErrMessChange
										]
									}
								</label>
							)}
						</div>

						<div className="flex flex-col">
							<label
								htmlFor="confirm_password"
								className="text-zinc-600 font-semibold tracking-tight text-sm"
							>
								Konfirmasi Password Baru
							</label>
							<div className="relative flex items-center">
								<Input
									ref={showConfirmPass}
									id="confirm_password"
									name="confirm_password"
									onChange={HandleConfirmPassword}
									type={!eyeConfirm ? 'password' : 'text'}
									className="mt-1 text-zinc-800 font-medium"
								/>
								<Button
									type="button"
									onClick={(e) =>
										TogglePassword(e, showConfirmPass)
									}
									className="absolute right-0 text-zinc-600 bg-transparent hover:bg-transparent focus:bg-transparent active:bg-transparent shadow-none border-none"
								>
									{!eyeConfirm ? (
										<Eye width={30} height={30} />
									) : (
										<EyeOff width={30} height={30} />
									)}
								</Button>
							</div>
							{errMessChange[
								'confirm_password' as keyof ErrMessChange
							] && (
								<label className="text-red-500 tracking-tight text-xs mt-1">
									{
										errMessChange[
											'confirm_password' as keyof ErrMessChange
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
									Mengedit...
								</>
							) : (
								<>
									<Lock />
									Edit Password
								</>
							)}
						</Button>
					</div>
				</form>
				<ol className="list-decimal p-3">
					<li className="text-xs md:text-sm text-zinc-600 mt-5 font-medium">
						Jika Anda lupa password lama anda bisa menghubungi
						Account Manager.
					</li>
					<li className="text-xs md:text-sm text-zinc-600 mt-2 font-medium max-w-[100ch]">
						Jika Anda belum pernah mengganti password Anda coba
						masukkan password Anda dengan format &quot;&lt;Nama
						Lengkap Tanpa Spasi&gt;/NM:/&lt;Nomor
						Induk&gt;#&lt;Tahun Masuk&gt;.&lt;Status (Mahasiswa /
						Siswa / Dosen / Guru)&gt;&quot; Contoh :{' '}
						<strong className="text-sm">
							{'JohnDoe/NM:/12345678/2022#Mahasiswa'}
						</strong>
					</li>
					<li className="mt-2 text-xs md:text-sm text-zinc-600 font-medium">
						Simpan password anda dengan baik.
					</li>
				</ol>
			</div>
		</div>
	);
}

export const dynamic = 'force-dynamic';
