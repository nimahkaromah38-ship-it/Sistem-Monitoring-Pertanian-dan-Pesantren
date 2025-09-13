'use client';

import Loading from '@/components/loading';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import * as React from 'react';

export default function NotFound() {
	const path = usePathname();
	const router = useRouter();

	React.useEffect(() => {
		const timeout = setTimeout(() => {
			router.back();
		}, 3000);

		return () => clearTimeout(timeout);
	}, [router]);
	return (
		<div className="w-full min-h-screen flex flex-col justify-center items-center p-5">
			<Image
				width={300}
				height={300}
				src="/not-found/not-found-img.webp"
				alt="not found image"
				loading="lazy"
				className="w-auto"
			/>
			<h1 className="mt-2 text-5xl font-bold text-zinc-500">Ooopss...</h1>
			<div className="mt-3 flex flex-col bg-zinc-200/[0.7] rounded overflow-hidden">
				<div className="px-4 flex bg-zinc-200/[0.7]">
					<p className="font-bold text-sm text-orange-500 border-r border-zinc-300 px-2 py-1">
						404
					</p>
					<p className="font-medium text-sm text-zinc-600 px-2 py-1">
						GET : {path}
					</p>
				</div>
				<hr className="w-full border border-zinc-300" />
				<div className="px-4 flex bg-zinc-200/[0.7]">
					<p className="font-bold text-sm text-orange-500 border-r border-zinc-300 px-2 py-1">
						Status
					</p>
					<div className="font-medium text-sm text-zinc-600 px-2 py-1 flex items-center gap-2">
						<Loading color="fill-zinc-600" /> Redirecting...
					</div>
				</div>
			</div>
		</div>
	);
}
