'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import Link from 'next/link';
import { FaRegEnvelope, FaRegUser } from 'react-icons/fa';
import { FaBars } from 'react-icons/fa6';
import { IoHomeOutline } from 'react-icons/io5';
import { CiFacebook, CiInstagram, CiImageOn } from 'react-icons/ci';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import { usePathname } from 'next/navigation';
import { MdOutlineSpaceDashboard } from 'react-icons/md';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import type { Navigation } from '@/types';
import { useModalState } from '@/lib/zustand';

export default function DashboardNavbar({ title }: { title?: boolean }) {
	const BASE_URL = process.env.BASE_URL || '';
	const { isOpen, setIsOpen } = useModalState();
	const pathName = usePathname();
	const listPath = pathName.split('/');
	listPath.splice(0, 1);
	const isPath = listPath[listPath.length - 1];
	return (
		<HiddenToVisible
			IsClassName={`border-b border-zinc-200 w-full flex px-6 sm:px-8 justify-center pt-2 backdrop-blur pb-3 gap-1.5 flex-col items-center bg-zinc-50/[0.80] sticky top-0 bg-zinc-100 z-[9] ${
				isOpen ? 'hidden' : ''
			}`}
		>
			<nav className="w-full flex justify-center items-center pt-3">
				<div
					className="flex justify-between w-full items-center"
					style={{
						backgroundImage:
							'radial-gradient(60px circle at 80px 40px, rgba(255, 244, 244, 0.3), transparent 80%)',
					}}
				>
					<div className="flex gap-1">
						<SidebarTrigger className="text-[#0095b2] hover:text-[#0095b2] flex items-center hover:bg-zinc-200" />
						<div className="hidden lg:flex">
							{listPath?.map((item: string, index: number) => (
								<Link
									key={index}
									href={'/dashboard/' + item}
									className={`flex items-center text-sm ${
										item === isPath
											? 'text-[#0095b2]'
											: 'text-zinc-500'
									}`}
								>
									<ChevronRight /> {item}
								</Link>
							))}
						</div>
					</div>
				</div>
			</nav>
		</HiddenToVisible>
	);
}
