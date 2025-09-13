'use client';

import {
	type LucideProps,
	ChartNoAxesCombined,
	Users,
	FileText,
	Settings,
	User,
	LogOut,
	UserPen,
	CalendarCheck2,
	IdCard,
	Bell,
	Newspaper,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { signOut, useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Loading from '@/components/loading';
import React, * as R from 'react';
import type { Santri } from '@/types';

// Menu items.

export default function AppSidebar() {
	const BASE_URL = process.env.BASE_URL || '';
	const { data: session, status } = useSession();
	const [load, setLoad] = R.useState<boolean>(false);
	const HandleLogout = () => {
		setLoad(true);
		setTimeout(() => {
			signOut();
		}, 1000);
	};
	const path = usePathname();
	const role = session?.user?.role;
	const sub_role = session?.user?.sub_role;

	let items: Array<{
		title: string;
		url: string;
		icon: React.ForwardRefExoticComponent<
			Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>
		>;
		match_path: string;
		intercept: string[] | null;
	}> = [];

	switch (role) {
		case 'santri':
			switch (sub_role) {
				case 'mahasiswa':
					items = [
						{
							title: 'Statistik Absensi',
							url: BASE_URL + '/dashboard',
							icon: ChartNoAxesCombined,
							match_path: 'Mahasiswa',
							intercept: null,
						},
						{
							title: 'Biodata Santri',
							url: BASE_URL + '/dashboard/mahasiswa/biodata',
							icon: IdCard,
							match_path: 'Biodata',
							intercept: ['tambah', 'upload', 'detail'],
						},
						{
							title: 'Jadwal Santri',
							url: BASE_URL + '/dashboard/mahasiswa/jadwal',
							icon: CalendarCheck2,
							match_path: 'Jadwal',
							intercept: null,
						},

						{
							title: 'Absensi Santri',
							url: BASE_URL + '/dashboard/mahasiswa/absensi',
							icon: UserPen,
							match_path: 'Absensi',
							intercept: ['submit', 'info'],
						},
						{
							title: 'Laporan',
							url: BASE_URL + '/dashboard/mahasiswa/laporan',
							icon: FileText,
							match_path: 'Laporan',
							intercept: ['detail'],
						},
						{
							title: 'Notifikasi',
							url: BASE_URL + '/dashboard/mahasiswa/notifikasi',
							icon: Bell,
							match_path: 'Notifikasi',
							intercept: ['detail'],
						},
						{
							title: 'Setelan',
							url: BASE_URL + '/dashboard/mahasiswa/setelan',
							icon: Settings,
							match_path: 'Setelan',
							intercept: null,
						},
					];
					break;
				case 'siswa':
					items = [
						{
							title: 'Statistik Absensi',
							url: BASE_URL + '/dashboard',
							icon: ChartNoAxesCombined,
							match_path: 'Siswa',
							intercept: null,
						},
						{
							title: 'Biodata Santri',
							url: BASE_URL + '/dashboard/siswa/biodata',
							icon: IdCard,
							match_path: 'Biodata',
							intercept: ['tambah', 'upload', 'detail'],
						},
						{
							title: 'Jadwal Santri',
							url: BASE_URL + '/dashboard/siswa/jadwal',
							icon: CalendarCheck2,
							match_path: 'Jadwal',
							intercept: null,
						},

						{
							title: 'Absensi Santri',
							url: BASE_URL + '/dashboard/siswa/absensi',
							icon: UserPen,
							match_path: 'Absensi',
							intercept: ['submit', 'info'],
						},
						{
							title: 'Laporan',
							url: BASE_URL + '/dashboard/siswa/laporan',
							icon: FileText,
							match_path: 'Laporan',
							intercept: ['detail'],
						},
						{
							title: 'Notifikasi',
							url: BASE_URL + '/dashboard/siswa/notifikasi',
							icon: Bell,
							match_path: 'Notifikasi',
							intercept: ['detail'],
						},
						{
							title: 'Setelan',
							url: BASE_URL + '/dashboard/siswa/setelan',
							icon: Settings,
							match_path: 'Setelan',
							intercept: null,
						},
					];
					break;
				case 'pengurus':
					items = [
						{
							title: 'Statistik',
							url: BASE_URL + '/dashboard',
							icon: ChartNoAxesCombined,
							match_path: 'pengurus',
							intercept: null,
						},
						{
							title: 'Biodata Pengurus',
							url: BASE_URL + '/dashboard/pengurus/biodata',
							icon: IdCard,
							match_path: 'Biodata',
							intercept: null,
						},
						{
							title: 'Notifikasi',
							url: BASE_URL + '/dashboard/pengurus/notifikasi',
							icon: Bell,
							match_path: 'Notifikasi',
							intercept: ['detail'],
						},
						{
							title: 'Daftar Santri',
							url: BASE_URL + '/dashboard/pengurus/santri',
							icon: Users,
							match_path: 'Santri',
							intercept: ['tambah', 'upload', 'detail'],
						},
						{
							title: 'Jadwal Santri',
							url: BASE_URL + '/dashboard/pengurus/jadwal',
							icon: CalendarCheck2,
							match_path: 'Jadwal',
							intercept: ['tambah', 'detail', 'absensi'],
						},

						{
							title: 'Laporan',
							url: BASE_URL + '/dashboard/pengurus/laporan',
							icon: FileText,
							match_path: 'Laporan',
							intercept: [
								'pengajuan',
								'detail_pengajuan',
								'penjualan',
								'detail_penjualan',
							],
						},
						{
							title: 'Setelan',
							url: BASE_URL + '/dashboard/pengurus/setelan',
							icon: Settings,
							match_path: 'Setelan',
							intercept: null,
						},
					];
					break;
				default:
					break;
			}
			break;
		case 'admin':
			switch (sub_role) {
				case 'dosen':
					items = [
						{
							title: 'Statistik',
							url: BASE_URL + '/dashboard',
							icon: ChartNoAxesCombined,
							match_path: 'Dosen',
							intercept: null,
						},
						{
							title: 'Daftar Santri',
							url: BASE_URL + '/dashboard/dosen/santri',
							icon: Users,
							match_path: 'Santri',
							intercept: ['tambah', 'upload', 'detail'],
						},
						{
							title: 'Notifikasi',
							url: BASE_URL + '/dashboard/dosen/notifikasi',
							icon: Bell,
							match_path: 'Notifikasi',
							intercept: ['detail'],
						},
						{
							title: 'Pengumuman',
							url: BASE_URL + '/dashboard/dosen/pengumuman',
							icon: Newspaper,
							match_path: 'Pengumuman',
							intercept: ['tambah', 'detail'],
						},
						{
							title: 'Setelan',
							url: BASE_URL + '/dashboard/dosen/setelan',
							icon: Settings,
							match_path: 'Setelan',
							intercept: null,
						},
					];
					break;
				case 'guru':
					items = [
						{
							title: 'Statistik',
							url: BASE_URL + '/dashboard',
							icon: ChartNoAxesCombined,
							match_path: 'Guru',
							intercept: null,
						},
						{
							title: 'Daftar Santri',
							url: BASE_URL + '/dashboard/guru/santri',
							icon: Users,
							match_path: 'Santri',
							intercept: ['tambah', 'upload', 'detail'],
						},
						{
							title: 'Notifikasi',
							url: BASE_URL + '/dashboard/guru/notifikasi',
							icon: Bell,
							match_path: 'Notifikasi',
							intercept: ['detail'],
						},
						{
							title: 'Pengumuman',
							url: BASE_URL + '/dashboard/guru/pengumuman',
							icon: Newspaper,
							match_path: 'Pengumuman',
							intercept: ['tambah', 'detail'],
						},
						{
							title: 'Setelan',
							url: BASE_URL + '/dashboard/guru/setelan',
							icon: Settings,
							match_path: 'Setelan',
							intercept: null,
						},
					];
					break;
				default:
					break;
			}
			break;
		case 'pengelola_kebun':
			break;
		default:
			break;
	}

	return (
		<Sidebar>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupContent>
						<SidebarMenu className="text-zinc-500">
							<SidebarMenuItem>
								<Image
									src="/logo/main.png"
									alt="logo"
									width="3000"
									height="3000"
									loading="lazy"
									className="w-full"
								/>
							</SidebarMenuItem>
							<hr></hr>
							<SidebarMenuItem>
								<Accordion
									type="single"
									collapsible
									className="my-2"
								>
									<AccordionItem value="item-1">
										<AccordionTrigger
											disabled={!!!session?.user}
											className="text-zinc-700 transition-all border-2 border-transparent hover:border-zinc-200 box-border items-center px-3 flex gap-3 rounded-md hover:bg-zinc-100 py-2"
										>
											<User className="text-[#0095b2]" />
											<div className="flex flex-grow flex-col">
												{session?.user ? (
													<>
														<h2 className="text-sm font-bold">
															{
																(
																	session?.user as Santri
																)?.full_name
															}
															{session?.user
																?.role ===
																'accounts_manager' &&
																'Accounts Manager'}
														</h2>
														<p className="text-xs">
															{
																(
																	session?.user as Santri
																)?.nomor_induk
															}
														</p>
													</>
												) : (
													<>
														<Skeleton className="w-[75%] h-[16px] rounded-full" />
														<Skeleton className="mt-1 w-[75%] h-[9px] rounded-full" />
													</>
												)}
											</div>
										</AccordionTrigger>
										<AccordionContent className="pt-3">
											<Button
												disabled={load}
												onClick={HandleLogout}
												className="w-full flex items-center bg-[#0095b2] py-0.5 hover:bg-[#0095b2]/[0.8]"
											>
												{load ? (
													<>
														<Loading /> Proses...
													</>
												) : (
													<>
														<LogOut /> Keluar
													</>
												)}
											</Button>
										</AccordionContent>
									</AccordionItem>
								</Accordion>
							</SidebarMenuItem>
							<hr className="mb-4"></hr>
							{items.map((item) => {
								const _matcher = path.split('/');

								let matcher = _matcher[_matcher.length - 1];
								let initial_match =
									item.match_path.toLowerCase();
								if (item.intercept) {
									if (
										item.intercept.indexOf(matcher) !== -1
									) {
										matcher = path
											.split('/')
											.slice(-2)
											.join('/');
										initial_match = [
											item.match_path.toLowerCase(),
											item.intercept[
												item.intercept.indexOf(matcher)
											],
										].join('/');
									}
								}
								return (
									<SidebarMenuItem key={item.title}>
										<SidebarMenuButton
											asChild
											className={`px-4 ${
												matcher.includes(
													initial_match.toLowerCase()
												)
													? 'bg-[#0095b2] text-zinc-100 hover:bg-[#0095b2]/[0.8] hover:text-zinc-200'
													: 'text-zinc-700 hover:bg-zinc-200 hover:text-[#0095b2]'
											}`}
										>
											<Link href={item.url}>
												<item.icon />
												<span>{item.title}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
