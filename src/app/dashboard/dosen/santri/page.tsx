'use client';
import Image from 'next/image';
import HighlightText from '@/components/part/HighlightText';
import Loading from '@/components/loading';
import {
	DropdownMenu,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import { useSession } from 'next-auth/react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useModalState, useUserDetailState } from '@/lib/zustand';
import { Skeleton } from '@/components/ui/skeleton';
import {
	Users,
	Dot,
	User,
	ChevronDown,
	FileSpreadsheet,
	Download,
	Upload,
	ArrowUpDown,
	Search,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import type { Admin, User as Pengguna, Santri } from '@/types';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { is } from 'date-fns/locale';

export default function UsersManagement() {
	const router = useRouter();
	const { isOpen, setIsOpen } = useModalState();
	const { setSantri } = useUserDetailState();
	const path = usePathname();
	const [users, setUsers] = React.useState<Santri[] | null | undefined>(null);
	const is_users = React.useRef<Santri[] | []>([]);
	const { data: session } = useSession();
	const [position, setPosition] = React.useState('terlama');
	const [searchKeyword, setSearchKeyword] = React.useState<string>('');
	const [load, setLoad] = React.useState<boolean>(false);
	const locations = React.useRef<string[] | null>(null);
	const currentLocation = React.useRef<string | null>(null);

	const fetchListUsers = React.useCallback(async () => {
		if ((session?.user as Admin)?.sub_role) {
			const response: Response = await fetch('/api/santri/get_all', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					sub_role:
						session?.user.sub_role === 'dosen'
							? 'mahasiswa'
							: 'siswa',
				}),
				cache: 'no-store',
			});
			const result = await response.json();
			if (response?.ok) {
				const isUsers = result.data;
				is_users.current = isUsers;
				const uniqueLocations = Array.from(
					new Set(isUsers.map((user: Santri) => user.location))
				);
				locations.current = uniqueLocations as string[];
				isUsers.forEach(
					(person: Pengguna, index: number) =>
						(person.originalIndex = index)
				);
				setUsers(isUsers);
				setPosition('terlama');
			}
		}
	}, [setUsers, (session?.user as Admin)?.sub_role, path]);

	const HandleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!is_users.current || is_users.current.length === 0 || !users)
			return;
		if (e.target.value === '') {
			setSearchKeyword('');
			setUsers(is_users.current);
			return;
		}
		setSearchKeyword(e.target.value);
		const filtered: Santri[] = is_users.current.filter((user: Santri) => {
			if (!Number(e.target.value)) {
				return user.full_name
					.toLowerCase()
					.includes(e.target.value.toLowerCase() || '');
			} else {
				return user.nomor_induk
					.toString()
					.includes(e.target.value || '');
			}
		});
		setUsers(filtered);
	};

	const handleDownload = async () => {
		if (!is_users.current || is_users.current.length === 0) return;
		setLoad(true);
		try {
			const response = await fetch('/api/santri/download', {
				method: 'GET',
			});

			if (!response.ok) {
				throw new Error('Failed to download file');
			}

			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			const filename =
				response.headers
					.get('Content-Disposition')
					?.split('filename=')[1] || 'downloaded_file';
			a.download = filename.replace(/"/g, '');
			document.body.appendChild(a);
			a.click();
			a.remove();
			window.URL.revokeObjectURL(url);
			setLoad(false);
		} catch (error) {
			console.error('Download error:', error);
			setLoad(false);
		}
	};

	React.useEffect(() => {
		if (users) {
			let sortedUsers = [...is_users.current];
			currentLocation.current = null;
			switch (position) {
				case 'terbaru':
					sortedUsers.sort(
						(a, b) =>
							(a?.originalIndex as number) -
							(b?.originalIndex as number)
					);
					setUsers(sortedUsers.reverse());
					break;
				case 'terlama':
					setUsers(
						sortedUsers.sort(
							(a, b) =>
								(a?.originalIndex as number) -
								(b?.originalIndex as number)
						)
					);
					break;
				case 'nama':
					setUsers(
						sortedUsers?.sort((a, b) =>
							a.full_name.localeCompare(b.full_name)
						)
					);
					break;
				case 'nomor_induk':
					setUsers(
						sortedUsers?.sort(
							(a, b) => a.nomor_induk - b.nomor_induk
						)
					);
					break;
				default:
					currentLocation.current = position;
					const filteredUsers = is_users.current.filter(
						(user: Santri) => {
							return user.location === position;
						}
					);
					setUsers(filteredUsers);
					break;
			}
		}
	}, [position]);

	React.useEffect(() => {
		fetchListUsers();
	}, [fetchListUsers, path]);

	return (
		<div
			className={`py-3.5 flex flex-col w-full flex-grow ${
				isOpen ? 'max-h-screen overflow-y-hidden' : ''
			}`}
		>
			<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
				<Users width={20} height={20} className="text-[#0095b2]" />{' '}
				Daftar Santri
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Di halaman ini Anda dapat menambahkan, mengedit, dan menghapus
				data Santri
			</p>
			<div className="w-full pt-1 pb-4 flex flex-col lg:flex-row justify-between mt-4 items-start lg:items-center">
				<div className="w-full lg:w-fit flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
					<div className="text-start text-sm font-bold text-zinc-800 flex items-center gap-2">
						<div className="flex items-center gap-2">
							<div className="flex items-center gap-2">
								Total Santri{' '}
								{session?.user?.sub_role === 'dosen'
									? `Mahasiswa`
									: 'Siswa'}
								{currentLocation.current &&
									` di ${currentLocation.current}`}
							</div>
						</div>
						<Dot className="text-zinc-500" />
						<div className="flex items-center gap-1 text-[#0095b2]">
							{users ? (
								users?.length
							) : (
								<Skeleton className="mt-1 w-[18px] h-[9px] rounded-full" />
							)}
						</div>
					</div>
					<Button className="lg:hidden w-full sm:w-fit mt-3 sm:mt-0 hover:bg-[#0095b2]/[0.8] bg-[#0095b2]">
						<Link
							href={`/dashboard/${session?.user?.sub_role}/santri/tambah`}
							className="w-full h-full"
							onClick={() => setIsOpen(true)}
						>
							+ Tambah Santri
						</Link>
					</Button>
				</div>

				<div className="mt-2 lg:mt-0 flex gap-2 w-full justify-center lg:w-fit">
					<div className="w-full lg:w-fit flex gap-2 items-center">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
									disabled={
										!is_users.current ||
										is_users.current.length === 0
									}
								>
									<ArrowUpDown /> Urutkan
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-56 text-zinc-600">
								<DropdownMenuRadioGroup
									value={position}
									onValueChange={setPosition}
								>
									<DropdownMenuRadioItem value="nama">
										Nama
									</DropdownMenuRadioItem>
									<DropdownMenuRadioItem value="nomor_induk">
										Nomor Induk
									</DropdownMenuRadioItem>
									<DropdownMenuRadioItem value="terbaru">
										Terbaru
									</DropdownMenuRadioItem>
									<DropdownMenuRadioItem value="terlama">
										Terlama
									</DropdownMenuRadioItem>
									{locations.current &&
										locations.current.length > 1 &&
										locations.current.map(
											(location: string, index): any => (
												<DropdownMenuRadioItem
													key={index}
													value={location}
												>
													{location
														.charAt(0)
														.toUpperCase() +
														location.slice(1)}
												</DropdownMenuRadioItem>
											)
										)}
								</DropdownMenuRadioGroup>
							</DropdownMenuContent>
						</DropdownMenu>

						<div className="flex-grow relative flex items-center">
							<Search
								width={16}
								height={16}
								className={`absolute ml-2 ${
									!is_users.current ||
									is_users.current.length === 0
										? 'text-zinc-300'
										: 'text-zinc-500'
								}`}
							/>
							<Input
								onChange={HandleSearch}
								className="py-0.5 pl-8 w-full placeholder:text-sm"
								placeholder="Cari Pengguna"
								disabled={
									!is_users.current ||
									is_users.current.length === 0
								}
							/>
						</div>
					</div>
					<Button className="hidden lg:flex hover:bg-[#0095b2]/[0.8] bg-[#0095b2]">
						<Link
							href={`/dashboard/${session?.user?.sub_role}/santri/tambah`}
							className="w-full h-full"
							onClick={() => setIsOpen(true)}
						>
							+ Tambah Santri
						</Link>
					</Button>
				</div>
			</div>
			<div className="w-full flex flex-col gap-2 mt-3">
				{!users ? (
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
									<Skeleton className="w-[60px] h-[15px] rounded-full hidden md:flex" />
									<Skeleton className="w-[15px] h-[15px] rounded-full" />
								</div>
							</div>
						))
				) : users.length !== 0 ? (
					users.map((user, i) => (
						<div
							key={i}
							className="w-full bg-zinc-100 px-5 py-3 rounded-md flex gap-4 hover:bg-zinc-200 group"
						>
							<User
								className="text-[#0095b2] p-2 rounded-full bg-zinc-200 group-hover:bg-zinc-300"
								width={30}
								height={30}
							></User>

							<div className="flex flex-col justify-center flex-grow">
								<h1 className="font-bold text-zinc-700 text-xs">
									{HighlightText(
										user.full_name,
										searchKeyword
									)}
								</h1>
								<p className="text-[0.65rem] text-zinc-500">
									{HighlightText(
										user.nomor_induk.toString(),
										searchKeyword
									)}
								</p>
								<p className="text-[0.65rem] text-zinc-500">
									{user.location}
								</p>
							</div>
							<div className="flex gap-3 items-center">
								<p className="font-medium px-4 py-1 rounded-full border border-[#0095b2] bg-[#0095b2]/[0.1] text-[#0095b2] text-xs hidden md:flex">
									{user.sub_role}
								</p>
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<Link
												onClick={() => {
													setSantri(user);
													setIsOpen(true);
												}}
												href={`/dashboard/${session?.user?.sub_role}/santri/detail`}
												className="p-0.5 text-[#0095b2] border-2 border-[#0095b2] rounded-full"
											>
												<ChevronDown
													width={18}
													height={18}
												/>
											</Link>
										</TooltipTrigger>
										<TooltipContent>
											<p>Detail Santri</p>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							</div>
						</div>
					))
				) : (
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
			<div className="pt-6 md:flex gap-2">
				<Button
					onClick={handleDownload}
					disabled={
						!is_users.current ||
						is_users.current.length === 0 ||
						load
					}
					className="items-centerr gap-2 mt-4 md:mt-0 w-full md md:w-fit flex justify-center bg-zinc-200/[0.5] hover:bg-zinc-200 text-teal-700"
				>
					{load ? (
						<>
							<Loading color="fill-teal-800" /> Mengunduh...
						</>
					) : (
						<>
							<Download /> <FileSpreadsheet /> Unduh data Santri
							(.xlsx)
						</>
					)}
				</Button>
			</div>
		</div>
	);
}
