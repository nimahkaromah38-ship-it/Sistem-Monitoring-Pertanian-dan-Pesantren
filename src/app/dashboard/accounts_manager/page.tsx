'use client';

import { Copy, User, X, XCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import * as React from 'react';
import Loading from '@/components/loading';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { formatTanggal } from '@/services/time';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sub } from 'date-fns';
import { PasswordSchema } from '@/lib/zod';

export default function DashboardAdminPage() {
	const { data: session } = useSession();
	const [subRole, setsubRole] = React.useState('');
	const [subRole2, setsubRole2] = React.useState('');
	const [load, setLoad] = React.useState<boolean>(false);
	const [load2, setLoad2] = React.useState<boolean>(false);
	const [errPassChange, setErrPassChange] = React.useState<string | null>(
		null
	);

	const [password, setPassword] = React.useState<string>('');
	const [errMessage, setErrMessage] = React.useState<{
		status: boolean;
		message: string;
	}>({
		status: false,
		message: '',
	});
	const [errMessage2, setErrMessage2] = React.useState<{
		status: boolean;
		message: string;
	}>({
		status: false,
		message: '',
	});
	const router = useRouter();
	const { toast } = useToast();

	const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const pass = PasswordSchema.safeParse(e.target.value);
		if (pass.success) {
			setErrPassChange(null);
		} else {
			setErrPassChange(pass.error.issues[0].message);
		}
	};

	const handleGetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const inputs = e.currentTarget
			.elements as unknown as HTMLInputElement[];
		const fields = ['ph_nomor_induk', 'ph_password'];
		const payloads: Record<string, string> = {};

		for (const input of inputs) {
			if (fields.includes(input.name)) {
				if (!input.value) return;

				payloads[input.name as keyof typeof payloads] = input.value;
			}
		}
		if (!subRole2) return;
		payloads['sub_role'] = subRole2;

		setLoad2(true);
		setErrMessage2({ status: false, message: '' });

		try {
			const response = await fetch('/api/account/get_password', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					password_acm: payloads.ph_password,
					nomor_induk: payloads.ph_nomor_induk,
					role: payloads.sub_role,
				}),
				cache: 'no-store',
			});

			if (response?.ok) {
				const result = await response.json();
				const isPassword = result?.data;

				setPassword(isPassword);
				(
					document.getElementById('modal_pw') as HTMLButtonElement
				).click();
			} else {
				throw new Error('Terjadi Kesalahan');
			}
		} catch (error) {
			setErrMessage2({
				status: true,
				message: 'Terjadi Kesalahan',
			});
		} finally {
			setLoad2(false);
		}
	};

	const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const inputs = e.currentTarget
			.elements as unknown as HTMLInputElement[];
		const fields = ['full_name', 'nomor_induk', 'password'];
		const payloads: Record<string, string> = {};

		for (const input of inputs) {
			if (fields.includes(input.name)) {
				if (!input.value) return;

				payloads[input.name as keyof typeof payloads] = input.value;
			}
		}
		if (!subRole) return;
		payloads['sub_role'] = subRole;
		payloads['role'] = 'admin';
		const password = PasswordSchema.safeParse(payloads.password);
		if (password.success) {
			setErrPassChange(null);
		} else {
			setErrPassChange(password.error.issues[0].message);
		}

		setLoad(true);
		setErrMessage({ status: false, message: '' });

		try {
			const response = await fetch('/api/account/add', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ admin: payloads }),
				cache: 'no-store',
			});

			if (response?.ok) {
				toast({
					title: 'Akun Berhasil Ditambahkan.',
					description: formatTanggal(new Date(Date.now())),
				});
				document.location.reload();
			} else {
				throw new Error('Terjadi Kesalahan');
			}
		} catch (error) {
			setErrMessage({
				status: true,
				message: 'Terjadi Kesalahan',
			});
			console.log(error);
		} finally {
			setLoad(false);
		}
	};
	return (
		<section className="w-full h-full">
			<div className={`px-5 py-3.5 flex flex-col w-full flex-grow`}>
				<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
					<User width={20} height={20} className="text-[#0095b2]" />{' '}
					Selamat Datang Di Managemensi Akun
				</h1>
				<p className="text-xs md:text-sm text-zinc-600 mt-2">
					Anda dapat menambahkan akun admin dan juga menjadi password
					helper
				</p>
				<Tabs defaultValue="add_account" className="w-full mt-5">
					<TabsList className="grid w-full grid-cols-2 bg-zinc-100 max-w-md items-center border border-zinc-300">
						<TabsTrigger value="add_account">
							Tambahkan Akun
						</TabsTrigger>
						<TabsTrigger value="password_helper">
							Password Helper
						</TabsTrigger>
					</TabsList>
					<TabsContent value="add_account" asChild>
						<form
							onSubmit={handleAdd}
							className="w-full flex flex-col items-center justify-center max-w-5xl"
						>
							{errMessage.message && (
								<p
									className={`${
										errMessage.status
											? 'text-red-500'
											: 'text-[#0095b2]'
									} text-sm font-semibold mt-2 flex items-center gap-2`}
								>
									<XCircle /> {errMessage.message}
								</p>
							)}
							<div className="mt-5 w-full grid grid-cols-1 grid-flow-row md:grid-cols-2 gap-5">
								<div className="flex flex-col mt-3 relative">
									<Input
										type="number"
										name="nomor_induk"
										id="nomor_induk"
										className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
										placeholder="nomor_induk"
									></Input>
									<label
										htmlFor="nomor_induk"
										className="bg-white text-xs text-zinc-600 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
									>
										Nomor Induk / Nomor Registrasi
									</label>
								</div>
								<div className="flex flex-col mt-3 relative">
									<Input
										type="text"
										name="full_name"
										id="full_name"
										className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
										placeholder="full_name"
									></Input>
									<label
										htmlFor="full_name"
										className="bg-white text-xs text-zinc-600 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
									>
										Nama Lengkap
									</label>
								</div>
								<div className="flex flex-col mt-3 relative">
									<Select
										name="subRole"
										onValueChange={setsubRole}
									>
										<SelectTrigger className="w-full text-xs">
											<SelectValue
												className="text-xs"
												placeholder="Pilih status Admin"
											/>
										</SelectTrigger>
										<SelectContent>
											<SelectGroup>
												<SelectLabel>
													Status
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
								</div>
								<div className="flex flex-col mt-3 relative">
									<Input
										onChange={handlePasswordChange}
										type="password"
										name="password"
										id="password"
										className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
										placeholder="password"
									></Input>
									<label
										htmlFor="password"
										className="bg-white text-xs text-zinc-600 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
									>
										Masukan Password
									</label>
									<label className="text-zinc-500 tracking-tight text-xs mt-1">
										Simpan Password terlebih dahulu sebelum
										ditambahkan.
									</label>
									{errPassChange && (
										<p
											className={`text-red-500 text-sm font-semibold mt-2 flex items-center gap-2`}
										>
											<XCircle /> {errPassChange}
										</p>
									)}
								</div>
								<Button
									type="submit"
									className="md:col-span-2 bg-[#0095b2] text-zinc-50 hover:bg-[#0095b2]/80 active:bg-[#0095b2]/80"
								>
									{load ? (
										<>
											<Loading /> Menambahkan...
										</>
									) : (
										'Tambah Akun'
									)}
								</Button>
							</div>
						</form>
					</TabsContent>
					<TabsContent value="password_helper" asChild>
						<form
							onSubmit={handleGetPassword}
							className="w-full flex flex-col items-center justify-center max-w-5xl"
						>
							{errMessage.message && (
								<p
									className={`${
										errMessage.status
											? 'text-red-500'
											: 'text-[#0095b2]'
									} text-sm font-semibold mt-2 flex items-center gap-2`}
								>
									<XCircle /> {errMessage.message}
								</p>
							)}
							<div className="mt-5 w-full grid grid-cols-1 grid-flow-row md:grid-cols-2 gap-5">
								<div className="flex flex-col mt-3 relative">
									<Input
										type="number"
										name="ph_nomor_induk"
										id="ph_nomor_induk"
										className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
										placeholder="ph_nomor_induk"
									></Input>
									<label
										htmlFor="ph_nomor_induk"
										className="bg-white text-xs text-zinc-600 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
									>
										Nomor Induk / Nomor Registrasi Pengguna
									</label>
								</div>

								<div className="flex flex-col mt-3 relative">
									<Select
										name="subRole2"
										onValueChange={setsubRole2}
									>
										<SelectTrigger className="w-full text-xs">
											<SelectValue
												className="text-xs"
												placeholder="Pilih status Pengguna"
											/>
										</SelectTrigger>
										<SelectContent>
											<SelectGroup>
												<SelectLabel>
													Status
												</SelectLabel>
												<SelectItem value="dosen">
													Dosen
												</SelectItem>
												<SelectItem value="guru">
													Guru
												</SelectItem>
												<SelectItem value="mahasiswa">
													Mahasiswa
												</SelectItem>
												<SelectItem value="siswa">
													Siswa
												</SelectItem>
												<SelectItem value="pengurus">
													Pengurus
												</SelectItem>
											</SelectGroup>
										</SelectContent>
									</Select>
								</div>
								<div className="flex flex-col mt-3 relative">
									<Input
										type="password"
										name="ph_password"
										id="ph_password"
										className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
										placeholder="ph_password"
									></Input>
									<label
										htmlFor="ph_password"
										className="bg-white text-xs text-zinc-600 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
									>
										Masukan Password Anda
									</label>
								</div>
								<Button
									type="submit"
									className="mt-3 bg-[#0095b2] text-zinc-50 hover:bg-[#0095b2]/80 active:bg-[#0095b2]/80"
								>
									{load2 ? (
										<>
											<Loading /> Memproses
										</>
									) : (
										'Dapatkan Password'
									)}
								</Button>
							</div>
						</form>
					</TabsContent>
				</Tabs>

				<Dialog>
					<DialogTrigger asChild>
						<Button
							variant="outline"
							id="modal_pw"
							className="hidden"
						></Button>
					</DialogTrigger>
					<DialogContent className="sm:max-w-md">
						<DialogHeader>
							<DialogTitle>Password Pengguna</DialogTitle>
							<DialogDescription>
								Copy Password Pengguna dengan menekan tombol
								copy
							</DialogDescription>
						</DialogHeader>
						<div className="flex items-center gap-2">
							<div className="grid flex-1 gap-2">
								<Label htmlFor="link" className="sr-only">
									Link
								</Label>
								<Input
									disabled
									readOnly
									id="link"
									value={password}
								/>
							</div>
						</div>
						<DialogFooter className="sm:justify-start">
							<DialogClose asChild>
								<Button
									type="button"
									variant="secondary"
									onClick={() => {
										window.navigator.clipboard.writeText(
											password
										);
										document.location.reload();
									}}
								>
									<Copy /> Copy
								</Button>
							</DialogClose>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</div>
		</section>
	);
}
