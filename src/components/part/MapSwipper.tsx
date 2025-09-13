'use client';

import { useState } from 'react';
import { Autoplay, EffectCards, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { motion } from 'framer-motion';
import { fadeInVariant } from '@/components/motions';
import { FaLocationDot } from 'react-icons/fa6';
import { FaArrowDown, FaArrowUp } from 'react-icons/fa';
import type { MapList } from '@/types';
import { useManageSwiperCurrent } from '@/lib/zustand';

export default function MapSwipper() {
	const [currentIndex, setCurrentIndex] = useState<number>(0);

	const mapList: MapList[] = [
		{
			title: 'STMIK Komputama Majenang',
			src: 'https://maps.google.com/maps?width=600&height=400&hl=en&q=cikarag,cilempuyang&t=&z=14&ie=UTF8&iwloc=B&output=embed',
			desc: 'RT 04, RW 01, Dusun Gondorukem, Desa Cilempuyang, Kecamatan Cimanggu, Kabupaten Cilacap',
		},
		{
			title: 'Ponpes & Kebun Jambu Cikarag',
			src: 'https://maps.google.com/maps?width=600&height=400&hl=en&q=cikarag,cilempuyang&t=&z=14&ie=UTF8&iwloc=B&output=embed',
			desc: 'RT 02, RW 05, Dusun Cikarag, Desa Cilempuyang, Kecamatan Cimanggu, Kabupaten Cilacap',
		},
		{
			title: 'Ponpes & Kebun Durian Cipetir',
			src: 'https://maps.google.com/maps?width=600&height=400&hl=en&q=cikarag,cilempuyang&t=&z=14&ie=UTF8&iwloc=B&output=embed',
			desc: 'RT 04, RW 01, Dusun Cipetir, Desa Bener, Kecamatan Majenang, Kabupaten Cilacap',
		},
		{
			title: 'Ponpes & Kebun Durian Cipotet',
			src: 'https://maps.google.com/maps?width=600&height=400&hl=en&q=cikarag,cilempuyang&t=&z=14&ie=UTF8&iwloc=B&output=embed',
			desc: 'RT 03, RW 01, Dusun Pesahangan, Desa Pesahangan, Kecamatan Cimanggu, Kabupaten Cilacap',
		},
	];

	const { setSwiperCurrent } = useManageSwiperCurrent();

	return (
		<motion.div
			variants={fadeInVariant}
			className="relative w-full overflow-visible max-h-screen"
		>
			<Swiper
				effect={'cards'}
				grabCursor={true}
				autoplay={{
					delay: 7000,
				}}
				modules={[EffectCards, Navigation, Autoplay]}
				direction={'vertical'}
				navigation={{
					nextEl: '.swiper-navigation .swiper-button-next',
					prevEl: '.swiper-navigation .swiper-button-prev',
				}}
				onSlideChange={(swiper) => {
					setSwiperCurrent(swiper.activeIndex);
					console.log(swiper.activeIndex);
				}}
				className="w-full h-40 overflow-visible relative flex justify-end"
			>
				<div className="hidden">
					<div className="swiper-navigation absolute w-1/4 -right-10 top-0 hidden h-full flex-col items-center justify-center gap-5 md:flex">
						<button className="swiper-button-prev hidden">
							<FaArrowUp />
						</button>
						<button className="swiper-button-next hidden">
							<FaArrowDown />
						</button>
					</div>
				</div>
				{mapList.map((maps: MapList, i: number) => {
					return (
						<SwiperSlide
							key={i}
							className="w-full flex flex-col bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden p-1"
						>
							<div className="overflow-hidden rounded-lg flex flex-col bg-zinc-100 border border-zinc-200">
								<div className="w-full">
									<iframe
										className="w-full object-cover h-40"
										src={maps.src}
									></iframe>
								</div>
							</div>
						</SwiperSlide>
					);
				})}
			</Swiper>
		</motion.div>
	);
}
