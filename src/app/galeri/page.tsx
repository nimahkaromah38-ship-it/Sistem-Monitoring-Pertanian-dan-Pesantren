'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
	FaRegUser,
	FaArrowUp,
	FaArrowDown,
	FaArrowLeft,
	FaArrowRight,
} from 'react-icons/fa';
import { CiImageOn } from 'react-icons/ci';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { LuLampCeiling } from 'react-icons/lu';
import { MdOutlineMosque } from 'react-icons/md';
import { GiFarmer } from 'react-icons/gi';
import { IoExtensionPuzzleOutline, IoCheckmarkOutline } from 'react-icons/io5';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import R, { ReactElement, type MouseEvent } from 'react';
import Slider from '@/components/part/HeadSlider';
import MapSwipper from '@/components/part/MapSwipper';
import WaveLine from '@/components/svg/WaveLine';
import { useManageSwiperCurrent } from '@/lib/zustand';
import { MapList } from '@/types';
import { Home, MapPin } from 'lucide-react';

const galleryImage = [
	'/image/cikarag.jpeg',
	'/image/cipetir.jpeg',
	'/image/cipetir.jpeg',
	'/image/cikarag.jpeg',
	'/image/cipetir.jpeg',
	'/image/cikarag.jpeg',
	'/image/cipetir.jpeg',
	'/image/cikarag.jpeg',
	'/image/cipetir.jpeg',
	'/image/cipetir.jpeg',
	'/image/cikarag.jpeg',
	'/image/cipetir.jpeg',
	'/image/001.JPG',
];

export default function HomePage() {
	return (
		<>
			<section className="mt-10 w-full px-6 sm:px-8 flex justify-center items-center mb-20">
				<div className="w-full max-w-5xl flex flex-col sm:items-center">
					<h1 className="sm:text-center tracking-tighter text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-br from-[#0095b2] to-zinc-800 text-transparent inline-block bg-clip-text max-w-[19ch]">
						Sistem Monitoring Santri, Pertanian dan Pesantren
						<WaveLine />
					</h1>
					<p className="text-xs text-zinc-800 mt-4 sm:text-sm font-semibold sm:text-center max-w-[30ch]">
						Jika tanaman disiram air maka kita disiram dengan ilmu
					</p>
					<div className="mt-5 flex sm:justify-center gap-3 flex-wrap">
						<Link
							href="/"
							className="px-5 py-1 text-sm sm:text-base text-zinc-50 bg-zinc-800 rounded-md hover:bg-zinc-600 transition-colors flex items-center gap-1 sm:gap-2 cursor-pointer"
						>
							<Home /> Beranda
						</Link>
						<Link
							href="/login"
							className="px-5 py-1 text-sm sm:text-base text-zinc-800 rounded-md transition-colors flex items-center gap-1 sm:gap-2 border-2 border-zinc-800 cursor-pointer"
						>
							<FaRegUser /> Masuk
						</Link>
					</div>
					<div className="flex justify-content-center">
						<div className="mx-auto mt-8 w-auto columns-2 md:columns-3 lg:columns-4 gap-x-4">
							{galleryImage.map((src: string, i: number) => (
								<Image
									key={i}
									className="w-full mb-4 rounded-lg break-inside-avoid"
									src={src}
									width={200}
									height={200}
									alt={''}
								/>
							))}
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
