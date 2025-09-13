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
import { MapPin } from 'lucide-react';

//https://maps.app.goo.gl/jWq1EvvxACS79HT88?g_st=aw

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

const keunggulan = [
	{
		title: 'Manajemen pengolahan tanah, air, tanaman',
		deskripsi: [
			'Persiapan dan pengolahan lahan pertanian',
			'Memilih tanaman dan pola tanam',
			'Mulai irigasi dan pertanian',
			'Pupuk dan pemupukan',
			'Pola pengendalian gulma',
			'Penyiangan',
			'Pengendalian hama dan penyakit',
			'Pemulihan tanaman',
		],
	},
	{
		title: 'Budidaya buah-buahan',
		deskripsi: [
			'Sosial culture pertanian',
			'Persiapan pembuahan',
			'Pembuahan',
			'Pemeliharaan buah',
			'Panen dan pasca panen',
			'Pemeliharaan lingkungan pertanian',
		],
	},
	{
		title: 'Pengolahan hasil pertanian',
		deskripsi: [
			'Agrobisnis',
			'Kewirausahaan',
			'Digital marketing',
			'Marketplace',
			'Perhitungan zakat pertanian dan perdagangan',
		],
	},
];

export default function HomePage() {
	const [dataLocation, setDataLocation] = R.useState<MapList>({
		title: 'Ponpes & Kebun Jambu Cikarag',
		src: 'https://maps.google.com/maps?width=600&height=400&hl=en&q=cikarag,cilempuyang&t=&z=14&ie=UTF8&iwloc=B&output=embed',
		desc: 'Cilempuyang, Cimanggu, Cilacap Regency, Central Java 53256, Indonesia',
	});
	const { swiperCurrent } = useManageSwiperCurrent();
	R.useEffect(() => {
		let navigation = (cn: string): HTMLButtonElement =>
			document.querySelector(cn) as HTMLButtonElement;
		navigation('.prev').disabled = swiperCurrent === 0;
		navigation('.next').disabled = swiperCurrent === 2;

		setDataLocation(mapList[swiperCurrent]);
	}, [swiperCurrent]);
	const HandleNavigate = (e: MouseEvent<HTMLButtonElement>) => {
		let el: HTMLButtonElement = e.target as HTMLButtonElement;
		let elClass = el?.className.endsWith('next') ? 'next' : 'prev';
		const navigateButton: HTMLButtonElement | null = document.querySelector(
			`.swiper-button-${elClass}`
		);
		navigateButton?.disabled || navigateButton?.click();
	};
	return (
		<>
			<Slider></Slider>
			<section className="mt-10 w-full px-6 sm:px-8 flex justify-center items-center">
				<div className="w-full max-w-5xl flex flex-col sm:items-center">
					<h1 className="sm:text-center tracking-tighter text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-br from-[#0095b2] to-zinc-800 text-transparent inline-block bg-clip-text max-w-[19ch]">
						Sistem Monitoring Santri, Pertanian dan Pesantren{' '}
						<WaveLine />
					</h1>
					<p className="text-xs text-zinc-800 mt-4 sm:text-sm font-semibold sm:text-center max-w-[30ch]">
						Jika tanaman disiram air maka kita disiram dengan ilmu
					</p>
					<div className="mt-5 flex sm:justify-center gap-3 flex-wrap">
						<Link
							href="/galeri"
							className="px-5 py-1 text-sm sm:text-base text-zinc-50 bg-zinc-800 rounded-md hover:bg-zinc-600 transition-colors flex items-center gap-1 sm:gap-2 cursor-pointer"
						>
							<CiImageOn /> Galeri
						</Link>
						<Link
							href="/login"
							className="px-5 py-1 text-sm sm:text-base text-zinc-800 rounded-md transition-colors flex items-center gap-1 sm:gap-2 border-2 border-zinc-800 cursor-pointer"
						>
							<FaRegUser /> Masuk
						</Link>
					</div>
					<div className="mt-8 flex sm:justify-center gap-3 md:gap-4 flex-col md:flex-row">
						<div className="h-72 md:h-auto z-[4] bg-zinc-50 w-full md:w-1/2 flex gap-1.5 justify-end relative items-center">
							<div className="z-[-3] h-[70%] absolute left-0 w-1/4 rounded-md bg-[#0095b2]"></div>
							<div className="h-full w-[45%] rounded-md bg-zinc-400 bg-visi bg-cover bg-no-repeat"></div>
							<div className="h-full w-1/2 rounded-md bg-zinc-400 bg-misi bg-cover bg-no-repeat"></div>
						</div>
						<div className="w-full md:w-1/2 flex flex-col md:px-3 mt-4 md:mt-0">
							<p className="text-xs md:text-sm font-medium text-zinc-500 flex items-center gap-1.5">
								<span className="relative flex h-2 w-2">
									<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0095b2] opacity-75"></span>
									<span className="relative inline-flex rounded-full h-2 w-2 bg-[#0095b2]"></span>
								</span>{' '}
								Sistem Monitoring Santri, Pertanian dan
								Pesantren
							</p>
							<h1 className="mt-2 tracking-tight text-3xl font-bold text-zinc-800">
								Visi dan Misi
							</h1>

							<div className="mt-5 relative z-[1]">
								<div className="ml-2.5 absolute w-0.5 z-[-1] bg-[#0095b2] inset-y-0"></div>
								<div className="flex">
									<h2 className="flex gap-2 items-center text-zinc-50 bg-[#0095b2] text-sm font-semibold px-2 w-auto rounded-l-md">
										<div className="w-2 h-2 rounded-full bg-zinc-50"></div>{' '}
										Visi
									</h2>
									<div className="w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-l-[10px] border-l-[#0095b2]"></div>
								</div>
								<div className="relative pl-6 mt-3 text-xs md:text-sm font-medium text-zinc-800 flex items-center">
									<p className="bg-zinc-50 z-[10] p-2 rounded border border-zinc-300 bg-gradient-to-br from-[#0095b2]/[0.1] to-transparent">
										Membentuk manusia yang bertakwa (beriman
										dan taat kepada Allah SWT.
									</p>
									<div className="absolute w-5 h-0.5 z-[-1] bg-[#0095b2] left-0 ml-1.5"></div>
									<div className="absolute w-2 h-2 z-[-1] bg-[#0095b2] rounded-full left-0 ml-1.5"></div>
								</div>
								<div className="flex mt-3">
									<h2 className="flex gap-2 items-center text-zinc-50 bg-[#0095b2] text-sm font-semibold px-2 w-auto rounded-l-md">
										<div className="w-2 h-2 rounded-full bg-zinc-50"></div>{' '}
										Misi
									</h2>
									<div className="w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-l-[10px] border-l-[#0095b2]"></div>
								</div>
								<div className="relative pl-6 mt-3 text-xs md:text-sm font-medium text-zinc-800 flex items-center">
									<p className="bg-zinc-50 z-[10] p-2 rounded border border-zinc-300 bg-gradient-to-br from-[#0095b2]/[0.1] to-transparent">
										Memberikan pendidikan berkualitas yang
										mengintegrasikan ilmu pengetahuan,
										teknologi, dan moral, Menghasilkan
										lulusan yang mampu mengaplikasikan
										ilmunya di masyarakat, Mengembangkan
										nilai-nilai Al-Qur&lsquo;an dan
										Al-Hadits Serta menjaga dan menguatkan
										umat dari paham sesat melalui peneguhan
										aqidah Ahlussunnah wal Jama&lsquo;ah dan
										penguatan kemandirian ekonomi serta
										sosial.
									</p>
									<div className="absolute w-5 h-0.5 z-[-1] bg-[#0095b2] left-0 ml-1.5"></div>
									<div className="absolute w-2 h-2 z-[-1] bg-[#0095b2] rounded-full left-0 ml-1.5"></div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			<section className="w-full mt-10 sm:px-8 flex justify-center items-center flex-col">
				<div className="w-full max-w-5xl flex flex-col items-center sm:rounded-xl bg-[#0095b2] px-6 py-4">
					<MdOutlineMosque className="text-5xl text-zinc-100" />
					<h1 className="text-zinc-100 font-bold tracking-tight text-2xl mt-3">
						Program Unggulan
					</h1>
					<p className="text-xs md:text-sm text-zinc-100 text-center">
						Eksplor kegiatan pembelajaran unggulan para santri.
					</p>
					<div className="w-full grid grid-cols-auto-fit gap-2 mt-4">
						{keunggulan.map(
							(
								item: { title: string; deskripsi: string[] },
								i: number
							) => (
								<div
									key={i}
									className="bg-zinc-100/[0.1] rounded-md flex flex-col items-center px-6 py-4 w-full"
								>
									<div className="text-zinc-100 flex flex-col items-center gap-1.5">
										<GiFarmer className="text-3xl" />
										<div>
											<h1 className="text-xl font-semibold">
												{item?.title}
											</h1>
											<p className="text-xs md:text-sm">
												{item?.deskripsi?.join(', ')}
											</p>
										</div>
									</div>
								</div>
							)
						)}
					</div>
				</div>
			</section>
			{/* <section className="mt-10 w-full px-6 sm:px-8 flex justify-center items-center">
				<div className="w-full max-w-5xl flex flex-col sm:items-center">
					<div className="flex sm:justify-center gap-3 flex-col md:flex-row-reverse">
						<div className="w-full md:w-1/2 flex gap-1.5 justify-between relative flex-row-reverse">
							<Image
								src="/image/cikarag.jpeg"
								alt="kegiatan"
								width={1000}
								height={1000}
								className="h-72 w-1/3 hover:w-1/2 peer transition-all rounded-md object-cover"
							/>
							<Image
								src="/image/cipetir.jpeg"
								alt="kegiatan"
								width={1000}
								height={1000}
								className="h-72 w-2/3 rounded-md object-cover peer-hover:w-1/2"
							/>
						</div>
						<div className="w-full md:w-1/2 flex flex-col md:px-3 mt-4 md:mt-0">
							<p className="text-xs md:text-sm font-medium text-zinc-500 flex items-center gap-1.5">
								<span className="relative flex h-2 w-2">
									<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0095b2] opacity-75"></span>
									<span className="relative inline-flex rounded-full h-2 w-2 bg-[#0095b2]"></span>
								</span>{' '}
								Sistem Monitoring Pertanian dan Pesantren
							</p>
							<h1 className="mt-2 tracking-tight text-3xl font-bold text-zinc-800">
								Kelebihan pondok pesantren berbasis tani
							</h1>
							<p className="mt-3 text-xs md:text-sm font-medium text-zinc-800">
								<span className="font-extrabold">Visi</span>{' '}
								Lorem ipsum dolor sit amet consectetur
								adipisicing elit. Repellendus mollitia
								temporibus, iure laborum voluptatibus cumque
								magnam odit!
							</p>
							<p className="mt-3 text-xs md:text-sm text-zinc-800 font-extrabold">
								Misi
							</p>
							<ul className="mt-3 flex flex-col gap-2 text-xs md:text-sm">
								<li className="flex gap-1.5 items-center">
									<IoCheckmarkOutline className="text-[#0095b2] text-xl" />{' '}
									Lorem, ipsum dolor sit amet consectetur
									adipisicing elit. Qui magni blanditiis
									repellat itaque recusandae, deleniti
									architecto soluta nisi.
								</li>
								<li className="flex gap-1.5 items-center">
									<IoCheckmarkOutline className="text-[#0095b2] text-xl" />{' '}
									Lorem, ipsum dolor sit amet consectetur
									adipisicing elit. Qui magni blanditiis
									repellat itaque recusandae, deleniti
									architecto soluta nisi.
								</li>
							</ul>
						</div>
					</div>
				</div>
			</section> */}
			<section className="mt-20 pb-10 w-full px-6 sm:px-8 flex justify-center items-center">
				<div className="w-full max-w-5xl flex flex-col sm:items-center">
					<div className="w-full flex sm:justify-center gap-3 flex-col md:flex-row">
						<div className="w-full md:w-1/2">
							<MapSwipper />
						</div>
						<div className="w-full md:w-1/2 flex flex-col md:flex-row md:px-3 mt-4 md:mt-0 gap-5">
							<div className="h-full flex md:flex-col gap-4 w-full justify-center md:w-fit">
								<Button
									className="hover:bg-[#0095b2] hover:text-zinc-200 text-[#0095b2] rounded-full p-2 w-fit h-fit bg-zinc-100 border-2 border-[#0095b2] prev"
									onClick={HandleNavigate}
								>
									<FaArrowUp className="hidden md:inline-flex" />
									<FaArrowLeft className="md:hidden" />
								</Button>
								<Button
									className="hover:bg-[#0095b2] hover:text-zinc-200 text-[#0095b2] rounded-full p-2 w-fit h-fit bg-zinc-100 border-2 border-[#0095b2] next"
									onClick={HandleNavigate}
								>
									<FaArrowDown className="hidden md:inline-flex" />
									<FaArrowRight className="md:hidden" />
								</Button>
							</div>
							<div className="flex flex-col flex-grow">
								<p className="text-xs md:text-sm font-medium text-zinc-500 flex items-center gap-1.5">
									<span className="relative flex h-2 w-2">
										<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0095b2] opacity-75"></span>
										<span className="relative inline-flex rounded-full h-2 w-2 bg-[#0095b2]"></span>
									</span>
									Sistem Monitoring Santri, Pertanian dan
									Pesantren
								</p>
								<h1 className="mt-2 tracking-tight text-3xl font-bold text-zinc-800">
									lokasi kami tersebar di berbagai daerah
								</h1>
								<p className="mt-3 text-lg md:text-sm font-semibold text-zinc-500">
									{dataLocation.title}
								</p>
								<p className="flex items-center gap-2 mt-3 text-sm md:text-xs font-semibold text-zinc-800">
									<MapPin className="text-[#0095b2]" />
									{dataLocation.desc}
								</p>
							</div>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
