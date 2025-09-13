'use client';

import Loading from '@/components/loading';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import FormModalAnimate from '@/components/framer/FormModal';
import { useModalState } from '@/lib/zustand';
import { CircleX, CloudUpload, Upload, X } from 'lucide-react';
import { FaFileExcel } from 'react-icons/fa';
import * as React from 'react';
import Link from 'next/link';
import { formatTanggal } from '@/services/time';

export default function Modal() {
	const { toast } = useToast();
	const { setIsOpen } = useModalState();
	const { data: session } = useSession();
	const [width, setWidth] = React.useState<number>(0);
	const [fileName, setFileName] = React.useState<string>('');
	const [disabled, setDisabled] = React.useState<boolean>(true);
	const [load, setLoad] = React.useState<boolean>(false);
	const [errorMessage, setErrorMessage] = React.useState<null | string>(null);
	const [fileSize, setFileSize] = React.useState<string>('');

	const router = useRouter();
	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		router.back();
		setIsOpen(false);
	};

	const HandleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file_name: string = e.target.files?.[0].name as string;
		const validExtensions = ['xlsx'];
		const fileExtension = file_name.split('.').pop()?.toLowerCase();

		if (!fileExtension || !validExtensions.includes(fileExtension)) {
			setErrorMessage('Mohon input file dengan ekstensi .xlsx');
			e.target.value = '';
			return;
		}

		setFileName(file_name);
		setFileSize(((e.target.files?.[0]?.size as number) / 1024).toFixed(2));
		setErrorMessage(null);
		setDisabled(false);
	};

	const HandleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const form = e.target as HTMLFormElement;

		if (!form['user_upload'].files[0]) return;

		setErrorMessage(null);
		setLoad(true);
		setDisabled(true);

		const formData = new FormData();
		formData.append('file', form['user_upload'].files[0]);

		const response = await fetch('/api/santri/upload', {
			method: 'PATCH',
			body: formData,
			cache: 'no-store',
		});

		if (response?.ok) {
			(
				document.querySelector(
					'input[name="user_upload"]'
				) as HTMLInputElement
			).value = '';
			setLoad(false);
			setErrorMessage(null);
			setDisabled(true);
			setFileName('');

			toast({
				title: 'Data Santri Berhasil Di Unggah.',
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
			(
				document.querySelector(
					'input[name="user_upload"]'
				) as HTMLInputElement
			).value = '';
			setFileName('');
			setLoad(false);
			if (response.status === 400) {
				const errMessage = (await response.json()).message.message;
				setErrorMessage(errMessage);
			} else
				setErrorMessage('Gagal Mengupload data Santri, Server Error');
		}
	};

	const deleteFile = () => {
		(
			document.querySelector(
				'input[name="user_upload"]'
			) as HTMLInputElement
		).value = '';
		setFileName('');
		setFileSize('');
		setDisabled(true);
	};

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

	return (
		<div className="max-h-screen md:max-h-none backdrop-blur-[1px] absolute inset-0 bg-zinc-500/[0.3] flex justify-center md:p-4">
			<div className="w-full max-h-screen flex justify-center items-center md:p-4">
				<FormModalAnimate
					drag={width >= 768}
					className="border-t bg-zinc-100 md:rounded-lg md:border-2 border-zinc-200 w-full h-full md:h-fit md:max-w-xl"
				>
					<HiddenToVisible
						IsClassName="w-full flex flex-col p-5 items-center justify-center h-full"
						delay={1.3}
					>
						<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
							Unggah Data Santri
						</h1>
						<p className="mt-3 text-xs md:text-sm text-zinc-500 text-center">
							Unggah File Dengan Ekstensi .xlsx dibawah ini. Unduh{' '}
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Link
											href="/documents/template_data_santri.xlsx"
											download="template_data_santri.xlsx"
											className="text-[#0095b2] font-bold"
										>
											File ini
										</Link>
									</TooltipTrigger>
									<TooltipContent>
										<p>Unduh File Template (.xlsx)</p>
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>{' '}
							untuk mengetahui format file yang benar.
						</p>
						{errorMessage && (
							<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
								<CircleX width={22} height={22} />{' '}
								{errorMessage}
							</p>
						)}
						<form onSubmit={HandleUpload} className="mt-5 w-full">
							<label
								htmlFor="user_upload"
								className="w-full flex flex-col justify-center items-center bg-zinc-200/[0.5] px-6 py-10 rounded-md cursor-pointer hover:bg-zinc-200"
							>
								<div className="bg-[#0095b2]/[0.1] text-[#0095b2] p-2 rounded-full">
									<CloudUpload width={40} height={40} />
								</div>
								<p className="mt-3 text-xs text-zinc-500 font-medium">
									Jelajahi File Untuk Mengupload
								</p>
							</label>
							<input
								onChange={HandleFileChange}
								type="file"
								accept=".xlsx"
								className="hidden file-box"
								name="user_upload"
								id="user_upload"
							/>
							{fileName && (
								<div className="w-full flex items-center gap-2 mt-5 hover:bg-zinc-200 bg-zinc-200/[0.5] p-3 rounded-md">
									<FaFileExcel className="text-4xl text-teal-700" />
									<div className="flex flex-col flex-grow">
										<p className="text-zinc-500 font-semibold text-sm">
											{fileName.length > 20
												? fileName.slice(0, 20) + '...'
												: fileName}
										</p>
										<p className="text-zinc-500 text-xs">
											{fileSize} KB
										</p>
									</div>
									<Button
										onClick={deleteFile}
										className="bg-transparent p-2 rounded-sm hover:bg-zinc-300 shadow-none border-none text-zinc-500"
									>
										<X />
									</Button>
								</div>
							)}

							<div className="mt-4 w-full md:flex md:gap-4">
								<Button
									type="submit"
									disabled={disabled}
									className="w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8] text-zinc-100"
								>
									{!load ? (
										<>
											<Upload /> Unggah
										</>
									) : (
										<>
											<Loading /> Mengunggah ...
										</>
									)}
								</Button>
								<Button
									type="button"
									onClick={closeModal}
									className="mt-4 md:mt-0 w-full flex justify-center items-center gap-2 hover:bg-zinc-200 text-zinc-800 bg-zinc-200/[0.5] hover:text-zinc-600"
								>
									Batal
								</Button>
							</div>
						</form>
					</HiddenToVisible>
				</FormModalAnimate>
			</div>
		</div>
	);
}
