'use client';

import { useUserDetailState } from '@/lib/zustand';
import { useSession } from 'next-auth/react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { User, Trash, CircleX, PencilLine } from 'lucide-react';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
	FullNameSchema,
	NomorIndukSchema,
	SubRoleSchema,
	SemesterSchema,
	TahunMasukSchema,
	KelasSchema,
	AddMhsSchema,
	AddSiswaSchema,
} from '@/lib/zod';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { z } from 'zod';
import FormModalAnimate from '@/components/framer/FormModal';
import type { User as Pengguna, Santri } from '@/types';
import Loading from '@/components/loading';
import { useModalState } from '@/lib/zustand';
import * as React from 'react';
import { formatTanggal } from '@/services/time';
import { is } from 'date-fns/locale';

export default function Modal() {
	const {
		santri,
		setFullName,
		setNomorInduk,
		setRole,
		setTahunMasuk,
		setSemester,
		setKelas,
	} = useUserDetailState();
	const [disabled, setDisabled] = React.useState<boolean>(true);
	const is_user = React.useRef(JSON.stringify(santri));
	const { setIsOpen } = useModalState();
	const { data: session } = useSession();
	const { toast } = useToast();
	const [width, setWidth] = React.useState<number>(0);
	const [Role, setRoles] = React.useState(
		santri?.sub_role === 'mahasiswa'
			? 'Semester'
			: santri?.sub_role === 'siswa'
			? 'Kelas'
			: santri?.sub_role === 'pengurus' && santri?.semester
			? 'Semester'
			: 'Kelas'
	);
	const [status, setStatus] = React.useState<
		'mahasiswa' | 'siswa' | 'pengurus'
	>(santri?.sub_role as 'mahasiswa' | 'siswa' | 'pengurus');

	const [nomorIndukMessage, setNomorIndukMessage] = React.useState<
		null | string
	>(null);
	const [roleMessage, setRoleMessage] = React.useState<null | string>(null);
	const [fullNameMessage, setFullNameMessage] = React.useState<null | string>(
		null
	);
	const [tahunMasukMessage, setTahunMasukMessage] = React.useState<
		null | string
	>(null);
	const [semesterKelasMessage, setSemesterKelasMessage] = React.useState<
		null | string
	>(null);
	const [errorMessage, setErrorMessage] = React.useState<null | string>(null);
	const [load, setLoad] = React.useState<boolean>(false);
	const [load_2, setLoad_2] = React.useState<boolean>(false);

	const router = useRouter();
	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		router.back();
		setIsOpen(false);
	};

	const handleChange = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			let { name, value } = e.target;
			try {
				switch (name) {
					case 'full_name':
						setFullName(value);
						FullNameSchema.parse(value);
						setFullNameMessage(null);
						break;
					case 'nomor_induk':
						setNomorInduk(Number(value));
						NomorIndukSchema.parse(Number(value));
						setNomorIndukMessage(null);
						break;
					case 'mahasiswa':
						setSemester(Number(value));
						SemesterSchema.parse(Number(value));
						setSemesterKelasMessage(null);
						break;
					case 'siswa':
						setKelas(Number(value));
						KelasSchema.parse(Number(value));
						setSemesterKelasMessage(null);
						break;
					case 'tahun_masuk':
						setTahunMasuk(Number(value));
						TahunMasukSchema.parse(Number(value));
						setTahunMasukMessage(null);
						break;

					default:
						break;
				}
			} catch (err) {
				if (err instanceof z.ZodError) {
					const firstError =
						err.errors[0]?.message || 'Invalid input';
					switch (name) {
						case 'full_name':
							setFullNameMessage(firstError);
							break;
						case 'nomor_induk':
							setNomorIndukMessage(firstError);
							break;
						case 'mahasiswa':
						case 'siswa':
							setSemesterKelasMessage(firstError);
							break;
						case 'tahun_masuk':
							setTahunMasukMessage(firstError);
							break;
						default:
							break;
					}
				}
			}
		},
		[]
	);

	const HandleRoleChange = (value: string) => {
		if (!santri) return;
		setStatus(value as 'mahasiswa' | 'siswa');
		setSemesterKelasMessage(null);
		setRoles(value === 'mahasiswa' ? 'Semester' : 'Kelas');
		if (value === 'pengurus') {
			setRoles(santri?.semester ? 'Semester' : 'Kelas');
		}

		setRole(value);

		try {
			SubRoleSchema.parse(value);
			setRoleMessage(null);
		} catch (err) {
			if (err instanceof z.ZodError) {
				setRoleMessage(err.errors[0]?.message || 'Invalid role');
			}
		}
	};

	const HandleDeleteUser = async (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		setLoad_2(true);
		setDisabled(true);
		setErrorMessage(null);
		(document.querySelector('.cancel-btn') as HTMLButtonElement).click();
		const user_id = santri?.user_id;
		const response = await fetch('/api/santri/delete', {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				user_id,
			}),
			cache: 'no-store',
		});
		if (response?.ok) {
			setLoad_2(false);
			setDisabled(false);
			toast({
				title: 'Data Santri Berhasil Dihapus.',
				description: formatTanggal(new Date(Date.now())),
			});
			await fetch('/api/revalidate', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					tag: 'get_data_santri',
				}),
			});
			router.back();
			router.refresh();
			setIsOpen(false);
		} else {
			setLoad_2(false);
			setDisabled(false);
			setErrorMessage('Gagal menghapus data Santri.');
		}
	};

	const HandleEditUser = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		console.log(is_user.current === JSON.stringify(santri));
		if (JSON.stringify(santri) === is_user.current) {
			alert('y');
			return;
		}
		const form = e.target as HTMLFormElement;
		const sub_role = (
			document.querySelector('select[name="role"]') as HTMLSelectElement
		)?.value;
		const Trigger = document.querySelector('.trigger') as HTMLButtonElement;

		const formData = {
			full_name: form['full_name'].value,
			nomor_induk: Number(form['nomor_induk'].value),
			password: `${form['full_name'].value.replace(/\s+/g, '')}/NM:/${
				form['nomor_induk'].value
			}#${form['tahun_masuk'].value}?${form[status]?.value}`,
			role: 'santri',
			sub_role,
			tahun_masuk: Number(form['tahun_masuk'].value),
			semester:
				Number(form['mahasiswa']?.value) ||
				Number(form['pengurus']?.value),
			kelas:
				Number(form['siswa']?.value) || Number(form['pengurus']?.value),
			location: santri?.location,
		};

		console.log(formData);
		console.log(santri);

		try {
			let result = {};
			if (status === 'pengurus') {
				result = formData?.semester
					? AddMhsSchema.parse(formData)
					: AddSiswaSchema.parse(formData);
			} else {
				result =
					status === 'mahasiswa'
						? AddMhsSchema.parse(formData)
						: AddSiswaSchema.parse(formData);
			}

			setLoad(true);
			setErrorMessage(null);
			setDisabled(true);
			const baseUrl = process.env.BASE_URL || '';
			let obj_result: Partial<Santri> = {};
			for (const key in result) {
				if (
					result[key as keyof typeof result] !==
					JSON.parse(is_user.current)[key]
				) {
					obj_result[key as keyof typeof obj_result] =
						result[key as keyof typeof result];
				}
			}
			obj_result.user_id = santri?.user_id || '';
			const response = await fetch('/api/santri/update', {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					data: obj_result,
				}),
				cache: 'no-store',
			});

			if (response?.ok) {
				setLoad(false);
				toast({
					title: 'Santri Berhasil Diupdate.',
					description: formatTanggal(new Date(Date.now())),
				});
				await fetch('/api/revalidate', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						tag: 'get_data_santri',
					}),
				});
				router.back();
				router.refresh();
				setIsOpen(false);
			} else {
				setLoad(false);
				setErrorMessage('Gagal mengedit data Santri');
				setDisabled(false);
			}
		} catch (err) {
			console.error(err);
			if (err instanceof z.ZodError) {
				const firstError = err.errors[0];

				switch (firstError?.path[0]) {
					case 'sub_role':
						setRoleMessage(firstError?.message);
						Trigger.click();
						break;
					case 'semester':
					case 'kelas':
						const isrole =
							firstError?.path[0] == 'semester'
								? 'mahasiswa'
								: 'siswa';
						form[isrole]?.focus();
						setSemesterKelasMessage(firstError?.message);
						break;
					case 'nomor_induk':
						setNomorIndukMessage(firstError?.message);
						form[firstError?.path[0]]?.focus();
						break;
					case 'full_name':
						setFullNameMessage(firstError?.message);
						form[firstError?.path[0]]?.focus();
						break;

					case 'tahun_masuk':
						setTahunMasukMessage(firstError?.message);
						form[firstError?.path[0]]?.focus();
						break;
					default:
						break;
				}
			}
		}
	};

	React.useEffect(() => {
		if (JSON.stringify(santri) !== is_user.current) {
			setDisabled(false);
		}
		if (JSON.stringify(santri) === is_user.current) {
			setDisabled(true);
		}
		setWidth(window.innerWidth);
		const handleResize = () => {
			setWidth(window.innerWidth);
		};
		window.addEventListener('resize', handleResize);
		return () => {
			window.removeEventListener('resize', handleResize);
		};
	}, [santri, setDisabled]);

	return (
		<>
			{santri && santri !== null ? (
				<div className="max-h-screen md:max-h-none backdrop-blur-[1px] absolute inset-0 bg-zinc-500/[0.3] flex justify-center md:p-4">
					<div className="w-full max-h-screen flex justify-center items-center md:p-4">
						<FormModalAnimate
							drag={width >= 768}
							className="border-t bg-zinc-100 md:rounded-lg md:border-2 border-zinc-200 w-full h-full md:h-fit md:max-w-2xl"
						>
							<HiddenToVisible
								IsClassName="w-full flex flex-col p-5 items-center"
								delay={1.3}
							>
								<div className="bg-[#0095b2]/[0.1] text-[#0095b2] p-2 mt-3 rounded-full">
									<User width={40} height={40} />
								</div>
								<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
									Informasi Santri
								</h1>
								<p className="text-xs md:text-sm text-zinc-500 px-3 text-center">
									Anda dapat langsung mengedit informasi dari
									Santri atau menghapusnya
								</p>
								{errorMessage && (
									<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
										<CircleX width={22} height={22} />{' '}
										{errorMessage}
									</p>
								)}

								<form
									noValidate
									onSubmit={HandleEditUser}
									name={status}
									className="mt-4 w-full flex flex-col p-2 lg:p-5"
								>
									<div className="w-full flex flex-col md:flex-row mt-5 gap-2 md:gap-4">
										<div className="w-full md:w-1/2 flex flex-col">
											<div className="flex flex-col relative">
												<Input
													onChange={handleChange}
													value={
														santri?.nomor_induk ||
														''
													}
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
													NIM/NIS
												</label>
											</div>

											{nomorIndukMessage && (
												<p className="text-red-500 font-medium text-xs mt-3 px-3">
													{nomorIndukMessage}
												</p>
											)}

											<div className="flex flex-col relative mt-5">
												{
													(
														<Select
															name="role"
															onValueChange={
																HandleRoleChange
															}
															value={
																santri.sub_role ||
																''
															}
														>
															<SelectTrigger className="w-full text-xs trigger">
																<SelectValue
																	className="text-xs text-zinc-600"
																	placeholder="Status"
																/>
															</SelectTrigger>
															<SelectContent>
																<SelectGroup>
																	<SelectLabel>
																		Pilih
																		Status
																		(Mahasiswa
																		/ Siswa)
																	</SelectLabel>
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
													) as React.ReactNode
												}
											</div>

											{roleMessage && (
												<p className="text-red-500 font-medium text-xs mt-3 px-3">
													{roleMessage}
												</p>
											)}

											<div className="flex flex-col mt-5 relative">
												<Input
													value={
														santri?.full_name || ''
													}
													onChange={handleChange}
													type="text"
													name="full_name"
													id="full_name"
													className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
													placeholder="full_name"
												></Input>
												<label
													htmlFor="full_name"
													className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
												>
													Nama Lengkap
												</label>
											</div>

											{fullNameMessage && (
												<p className="text-red-500 font-medium text-xs mt-3 px-3">
													{fullNameMessage}
												</p>
											)}
										</div>

										<div className="w-full mt-3 md:mt-0 md:w-1/2 flex flex-col">
											<div className="flex flex-col relative">
												<Input
													onChange={handleChange}
													value={
														santri?.tahun_masuk ||
														''
													}
													type="number"
													name="tahun_masuk"
													id="tahun_masuk"
													className="peer placeholder:text-transparent px-4 py-3 text-zinc-800"
													placeholder="tahun_masuk"
												></Input>
												<label
													htmlFor="tahun_masuk"
													className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
												>
													Tahun Masuk
												</label>
											</div>

											{tahunMasukMessage && (
												<p className="text-red-500 font-medium text-xs mt-3 px-3">
													{tahunMasukMessage}
												</p>
											)}

											<div className="level flex flex-col mt-5 relative">
												<Input
													onChange={handleChange}
													value={
														(santri.sub_role ===
														'mahasiswa'
															? santri.semester
															: santri.kelas) ||
														santri.sub_role ===
															'pengurus'
															? santri?.semester ||
															  santri?.kelas ||
															  ''
															: ''
													}
													type="number"
													name={status}
													id={status}
													className="peer placeholder:text-transparent px-4 py-3 text-zinc-800 smclass"
													placeholder={status}
												></Input>
												<label
													htmlFor={status}
													className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
												>
													{Role}
												</label>
											</div>

											{semesterKelasMessage && (
												<p className="text-red-500 font-medium text-xs mt-3 px-3">
													{semesterKelasMessage}
												</p>
											)}
										</div>
									</div>

									<div className="mt-6 w-full md:flex md:gap-4">
										<Button
											disabled={disabled}
											type="submit"
											className="w-full md:w-1/2 flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
										>
											{!load ? (
												<>
													<PencilLine /> Edit
												</>
											) : (
												<>
													<Loading /> Editing ...
												</>
											)}
										</Button>

										<AlertDialog>
											<AlertDialogTrigger asChild>
												<Button
													disabled={load_2}
													type="button"
													className="mt-4 md:mt-0 w-full md:w-1/2 flex justify-center items-center gap-2 bg-red-500 text-zinc-100 hover:bg-red-400/[0.8]"
												>
													{!load_2 ? (
														<>
															<Trash /> Hapus
														</>
													) : (
														<>
															<Loading />{' '}
															Menghapus ...
														</>
													)}
												</Button>
											</AlertDialogTrigger>
											<AlertDialogContent className="rounded-md box-border bg-transparent border-0 shadow-none p-1.5">
												<div className="grid w-full gap-4 p-6 shadow-lg sm:rounded-lg rounded-md bg-zinc-50">
													<AlertDialogHeader>
														<AlertDialogTitle>
															Anda yakin ingin
															menghapusnya?
														</AlertDialogTitle>
														<AlertDialogDescription>
															Tindakan ini tidak
															dapat dibatalkan.
															Tindakan ini akan
															memenghapus data
															Santri secara
															permanen dari
															server.
														</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AlertDialogCancel className="cancel-btn">
															Batal
														</AlertDialogCancel>
														<AlertDialogAction
															onClick={
																HandleDeleteUser
															}
															className="bg-red-500 hover:bg-red-400"
														>
															Hapus
														</AlertDialogAction>
													</AlertDialogFooter>
												</div>
											</AlertDialogContent>
										</AlertDialog>
									</div>
									<Button
										type="button"
										onClick={closeModal}
										className="mt-4 w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
									>
										Batal
									</Button>
								</form>
							</HiddenToVisible>
						</FormModalAnimate>
					</div>
				</div>
			) : null}
		</>
	);
}
