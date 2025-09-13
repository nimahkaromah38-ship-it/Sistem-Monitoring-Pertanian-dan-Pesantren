'use client';

import Image from 'next/image';
import { z } from 'zod';
import {
	passSchema,
	nomorIndukSchema,
	statusSchema,
	loginSchema,
} from '@/lib/zod';
import { FaUserLock } from 'react-icons/fa';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { signIn } from 'next-auth/react';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	ContainerLoginAnimate,
	LogoLoginAnimate,
	InputLoginAnimate,
	LabelLoginAnimate,
	FooterLoginAnimate,
	ButtonLoginAnimate,
} from '@/components/framer/LoginFormAnimate';
import Link from 'next/link';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import Loading from '@/components/loading';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { User, UserCog, Users } from 'lucide-react';

export default function LoginPage({ searchParams }: any) {
	const [passMessage, setPassMessage] = React.useState<string>('');
	const [nimMessage, setNimMessage] = React.useState<string>('');
	const [roleMessage, setRoleMessage] = React.useState<string>('');
	const [load, setLoad] = React.useState<boolean>(false);
	const [errMessage, setErrMessage] = React.useState<{
		status: boolean;
		message: string;
	}>({
		status: false,
		message: '',
	});
	const { push } = useRouter();
	const [status, setStatus] = React.useState<string>('');

	const callbackUrl = searchParams.callbackUrl || '/dashboard';

	const HandleNimChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		let nimnis: number = Number(e.target.value);
		try {
			nomorIndukSchema.parse(nimnis);
			setNimMessage('');
		} catch (err) {
			if (err instanceof z.ZodError) {
				setNimMessage(JSON.parse(err.message)[0].message);
			}
		}
	};
	const HandlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		let pass: string = e.target.value;
		try {
			passSchema.parse(pass);
			setPassMessage('');
		} catch (err) {
			if (err instanceof z.ZodError) {
				setPassMessage(JSON.parse(err.message)[0].message);
			}
		}
	};
	const HandleRoleChange = (e: string) => {
		try {
			statusSchema.parse(e);
			setRoleMessage('');
			setStatus(e);
		} catch (err) {
			if (err instanceof z.ZodError) {
				setRoleMessage(JSON.parse(err.message)[0].message);
			}
		}
	};

	const HandleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		interface Login extends EventTarget {
			nomor_induk: HTMLInputElement;
			password: HTMLInputElement;
			role: HTMLInputElement;
		}
		const el = e.target as Login;

		try {
			let validate = loginSchema.parse({
				nomor_induk: Number(el.nomor_induk.value),
				password: el.password.value,
				status: status,
			}) as {
				status?: string;
				nomor_induk: number;
				password: string;
				role: string;
				sub_role: string;
			};

			const statusUser = JSON.parse(validate.status as string);
			validate.role = statusUser.role;
			validate.sub_role = statusUser.sub_role;
			delete validate.status;
			setLoad(true);
			const login = await signIn('credentials', {
				redirect: false,
				...validate,
			});

			if (login) {
				if (login.ok) {
					setErrMessage({
						status: false,
						message: 'Login berhasil.',
					});
					setLoad(false);
					push(callbackUrl);
				} else {
					setLoad(false);
					setErrMessage({
						status: true,
						message:
							'Nomor Induk / Nomor Registrasi atau Password salah.',
					});
				}
			}
		} catch (error) {
			if (error instanceof z.ZodError) {
				const isErr = JSON.parse(error.message)[0];
				if (isErr.path[0] === 'nomor_induk') {
					el.nomor_induk.focus();
					setNimMessage(isErr.message);
				} else if (isErr.path[0] === 'password') {
					el.password.focus();
					setPassMessage(isErr.message);
				} else {
					setRoleMessage(isErr.message);
				}
			} else {
				setErrMessage({
					status: true,
					message: (error as Error).message,
				});
			}
		}
	};

	const parseStatus = (status: string) => {
		switch (status) {
			case 'mahasiswa':
				return 'Mahasiswa';
			case 'siswa':
				return 'Siswa';
			case 'pengurus':
				return 'Pengurus';
			case 'dosen':
				return 'Dosen';
			case 'guru':
				return 'Guru';
			case 'accounts_manager':
				return 'Akun Manager';
		}
	};
	return (
		<main className="w-full min-h-screen flex flex-col justify-center items-center p-6 bg-zinc-100 bg-wp bg-no-repeat bg-cover bg-center">
			<ContainerLoginAnimate>
				<LogoLoginAnimate>
					<Image
						src="/logo/main.png"
						alt="logo"
						width={960}
						height={540}
						className="w-2/3 object-cover"
						loading="lazy"
					/>
				</LogoLoginAnimate>
				<hr className="lg:hidden"></hr>

				<form
					onSubmit={HandleLogin}
					className="mt-3 mb-5 lg:w-1/3 flex flex-col p-5"
				>
					{errMessage.message && (
						<p
							className={`${
								errMessage.status
									? 'text-red-500'
									: 'text-[#0095b2]'
							} text-sm font-semibold mt-2 mb-4 px-3`}
						>
							{errMessage.message}
						</p>
					)}
					<LabelLoginAnimate delay={1}>
						Nomor Induk / Nomor Registrasi
					</LabelLoginAnimate>
					<InputLoginAnimate delay={1}>
						<Input
							onChange={HandleNimChange}
							type="number"
							name="nomor_induk"
							id="nomor_induk"
							className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
							placeholder="nomor_induk"
						></Input>
						<label
							htmlFor="nomor_induk"
							className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
						>
							Nomor Induk / Nomor Registrasi
						</label>
					</InputLoginAnimate>
					{nimMessage && (
						<p className="text-red-500 font-medium text-xs mt-3 px-3">
							{nimMessage}
						</p>
					)}
					<LabelLoginAnimate delay={1.3} top="mt-3">
						Password
					</LabelLoginAnimate>
					<InputLoginAnimate delay={1.3}>
						<Input
							onChange={HandlePasswordChange}
							type="password"
							name="password"
							id="password"
							className={`peer placeholder:text-transparent px-4 py-3 text-zinc-800 `}
							placeholder="password"
						></Input>
						<label
							htmlFor="password"
							className={`text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1`}
						>
							Masukan Password
						</label>
					</InputLoginAnimate>
					{passMessage && (
						<p className="text-red-500 font-medium text-xs mt-3 px-3">
							{passMessage}
						</p>
					)}
					<LabelLoginAnimate delay={1.6} top="mt-3">
						Status
					</LabelLoginAnimate>
					<InputLoginAnimate delay={1.6}>
						<Select
							name="role"
							onValueChange={HandleRoleChange}
							value={status || ''}
						>
							<SelectTrigger className="w-full text-xs">
								<SelectValue
									className="text-xs"
									placeholder="Pilih status Anda"
								>
									{status && (
										<span>
											{parseStatus(
												JSON.parse(status).sub_role
											)}
										</span>
									)}
								</SelectValue>
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									<SelectLabel>Status</SelectLabel>

									<Accordion
										type="single"
										collapsible
										className="my-2"
									>
										<AccordionItem value="item-1">
											<AccordionTrigger className="text-zinc-700 transition-all border-2 border-transparent hover:border-zinc-200 box-border items-center px-3 flex gap-3 rounded-md hover:bg-zinc-100 py-2">
												<User
													className="text-[#0095b2]"
													width={20}
													height={20}
												/>
												<div className="flex flex-grow flex-col">
													<h2 className="text-sm font-bold">
														Santri
													</h2>
												</div>
											</AccordionTrigger>
											<AccordionContent className="pt-3">
												<SelectItem value='{"role":"santri", "sub_role": "mahasiswa"}'>
													Mahasiswa KTP
												</SelectItem>
												<SelectItem value='{"role":"santri", "sub_role": "siswa"}'>
													Siswa STP
												</SelectItem>
											</AccordionContent>
										</AccordionItem>
									</Accordion>
									<Accordion
										type="single"
										collapsible
										className="my-2"
									>
										<AccordionItem value="item-1">
											<AccordionTrigger className="text-zinc-700 transition-all border-2 border-transparent hover:border-zinc-200 box-border items-center px-3 flex gap-3 rounded-md hover:bg-zinc-100 py-2">
												<User
													className="text-[#0095b2]"
													width={20}
													height={20}
												/>
												<div className="flex flex-grow flex-col">
													<h2 className="text-sm font-bold">
														Pengurus
													</h2>
												</div>
											</AccordionTrigger>
											<AccordionContent className="pt-3">
												<SelectItem value='{"role":"santri", "sub_role": "pengurus"}'>
													Pengurus
												</SelectItem>
											</AccordionContent>
										</AccordionItem>
									</Accordion>
									<Accordion
										type="single"
										collapsible
										className="my-2"
									>
										<AccordionItem value="item-1">
											<AccordionTrigger className="text-zinc-700 transition-all border-2 border-transparent hover:border-zinc-200 box-border items-center px-3 flex gap-3 rounded-md hover:bg-zinc-100 py-2">
												<UserCog
													className="text-[#0095b2]"
													width={20}
													height={20}
												/>
												<div className="flex flex-grow flex-col">
													<h2 className="text-sm font-bold">
														Penanggungjawab
													</h2>
												</div>
											</AccordionTrigger>
											<AccordionContent className="pt-3">
												<SelectItem value='{"role":"admin", "sub_role": "dosen"}'>
													Dosen
												</SelectItem>
												<SelectItem value='{"role":"admin", "sub_role": "guru"}'>
													Guru
												</SelectItem>
											</AccordionContent>
										</AccordionItem>
									</Accordion>
									<Accordion
										type="single"
										collapsible
										className="my-2"
									>
										<AccordionItem value="item-1">
											<AccordionTrigger className="text-zinc-700 transition-all border-2 border-transparent hover:border-zinc-200 box-border items-center px-3 flex gap-3 rounded-md hover:bg-zinc-100 py-2">
												<Users
													className="text-[#0095b2]"
													width={20}
													height={20}
												/>
												<div className="flex flex-grow flex-col">
													<h2 className="text-sm font-bold">
														Lainnya
													</h2>
												</div>
											</AccordionTrigger>
											<AccordionContent className="pt-3">
												<SelectItem value='{"role":"accounts_manager", "sub_role": "accounts_manager"}'>
													Akun Manager
												</SelectItem>
											</AccordionContent>
										</AccordionItem>
									</Accordion>
								</SelectGroup>
							</SelectContent>
						</Select>
					</InputLoginAnimate>
					{roleMessage && (
						<p className="text-red-500 font-medium text-xs mt-3 px-3">
							{roleMessage}
						</p>
					)}
					<ButtonLoginAnimate>
						<Button
							type="submit"
							disabled={load}
							className="w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
						>
							{!load ? (
								<>
									<FaUserLock /> Masuk
								</>
							) : (
								<>
									<Loading /> Masuk ...
								</>
							)}
						</Button>
					</ButtonLoginAnimate>
					{/* <FooterLoginAnimate>
						Belum punya akun?{' '}
						<Link href="/" className="font-semibold cursor-pointer">
							Hubungi admin
						</Link>
					</FooterLoginAnimate> */}
				</form>
			</ContainerLoginAnimate>
		</main>
	);
}
