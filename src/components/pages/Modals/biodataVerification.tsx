'use client';
import NextImage from 'next/image';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
	useModalState,
	useDayPositionState,
	useScheduleInfoState,
	useAttendanceInfoState,
	useBiodatastate,
} from '@/lib/zustand';
import { Skeleton } from '@/components/ui/skeleton';
import {
	UserPen,
	MapPin,
	Timer,
	Hand,
	Info,
	TriangleAlert,
	IdCard,
	Image as ImageIcon,
	SquareUser,
	ArrowDownUp,
	Book,
	Trash,
} from 'lucide-react';
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Link from 'next/link';
import * as React from 'react';
import type {
	Biodata,
	Santri,
	ScheduleAggregate,
	ErrMessChange,
	BiodataState,
} from '@/types';
import { usePathname, useRouter } from 'next/navigation';
import { timeToMinutes } from '@/services/time';
import { formatTanggal } from '@/services/time';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { format, parse } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover';
import { id, tr } from 'date-fns/locale';
import { models, set } from 'mongoose';
import { SelectSingleEventHandler } from 'react-day-picker';
import {
	ValidateWhatsappNumberChangeSchema,
	FullNameSchema,
	NomorSchema,
	JenisKelaminSchema,
	TempatLahirSchema,
	TanggalLahirSchema,
	AlamatSchema,
	EmailSchema,
	FormBiodataSchema,
} from '@/lib/zod';
import { z } from 'zod';
import Loading from '@/components/loading';
import { formatDate } from '@/services/time';
import FormModalAnimate from '@/components/framer/FormModal';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import {
	DropdownMenu,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
	DropdownMenuContent,
} from '@/components/ui/dropdown-menu';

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
import type { TNetInput } from 'face-api.js';

const loadImage = (base64: string): Promise<HTMLImageElement> => {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.src = base64;
		img.onload = () => resolve(img);
		img.onerror = (err) => reject(err);
	});
};

const getFaceDescriptor = async (
	base64: string
): Promise<Float32Array | false> => {
	const image = await loadImage(base64);
	const faceapi = await import('face-api.js');
	const detection = await faceapi
		.detectSingleFace(image, new faceapi.TinyFaceDetectorOptions())
		.withFaceLandmarks()
		.withFaceDescriptor();

	if (!detection) {
		return false;
	}
	return detection.descriptor;
};

let biodataTemplate: BiodataState = [
	{
		id: 'nomor_induk',
		label: 'Nomor Induk',
		info: '',
	},
	{
		id: 'location',
		label: 'Lokasi Asrama',
		info: 'Lokasi Tanggungjawab persyaratan beasiswa',
	},
	{
		id: 'full_name',
		label: 'Nama Lengkap',
		info: '',
	},
	{
		id: 'nisn',
		label: 'Nomor Induk Sekolah Nasional',
		info: 'Sesuaikan dengan raport atau ijazah anda',
	},
	{
		id: 'nik',
		label: 'Nomor Induk Kependudukan',
		info: 'Masukan NIK Sesuai dengan KTP atau KK',
	},

	{
		id: 'tempat_lahir',
		label: 'Tempat Lahir',
		info: '',
	},
	{
		id: 'tanggal_lahir',
		label: 'Tanggal Lahir',
		info: '',
	},
	{
		id: 'alamat',
		label: 'Alamat',
		info: 'RT/RW, Desa, Kecamatan, Kab/kota atau sesuaikan dengan alamat di KTP',
	},
	{
		id: 'jenis_kelamin',
		label: 'Jenis Kelamin',
		info: '',
	},
	{
		id: 'wa_number',
		label: 'Nomor Whatsapp',
		info: 'Jika tidak ada bisa cantumkan email orang tua atau saudara',
	},
	{
		id: 'email',
		label: 'Alamat Email',
		info: 'Jika tidak ada, bisa cantumkan email orang tua atau saudara',
	},
];

let ortuBiodataTemplate = (role: string): BiodataState => [
	{
		id: 'full_name',
		label: `Nama Lengkap ${role}`,
		info: '',
	},
	{
		id: 'nomor_induk',
		label: `Nomor Induk ${role}`,
		info: '',
	},
	{
		id: 'address',
		label: `Alamat ${role}`,
		info: 'RT/RW, Desa, Kecamatan, Kab/kota atau sesuaikan dengan alamat di KTP',
	},
	{
		id: 'phone',
		label: `Nomor Telepon ${role}`,
		info: 'Beri Tanda "-" jika tidak ada',
	},
	{
		id: 'job',
		label: `Pekerjaan ${role}`,
		info: '',
	},
	{
		id: 'income',
		label: `Penghasilan ${role}`,
		info: '',
	},
	{
		id: 'education',
		label: `Pendidikan Terakhir ${role}`,
		info: '',
	},
];

const listIncomes = [
	{ id: '0-1', label: 'Rp. 0 - Rp. 1.000.000' },
	{ id: '1-3', label: 'Rp. 1.000.000 - Rp. 3.000.000' },
	{ id: '3-5', label: 'Rp. 3.000.000 - Rp. 5.000.000' },
	{ id: '5+', label: 'Lebih dari Rp. 5.000.000' },
];

const listEducation = [
	{ id: 'no', label: 'Tidak berpendidikan formal' },
	{ id: '<= SLTA', label: '<= SLTA Sederajat' },
	{ id: 's1', label: 'S1' },
	{ id: 's2', label: 'S2' },
	{ id: 's3', label: 'S3' },
];

async function loadModels() {
	const faceapi = await import('face-api.js');

	const MODEL_URL = '/models';
	await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
	await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
	await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
}

export default function BiodataSantri() {
	const { isOpen, setIsOpen } = useModalState();
	const { toast } = useToast();
	const router = useRouter();
	const { data: session } = useSession();
	const [date, setDate] = React.useState<Date | null>(null);
	const [name, setName] = React.useState<string>('');
	const [bio, setBio] = React.useState<Biodata | null>(null);
	const [disabled, setDisabled] = React.useState<boolean>(true);
	const [loading, setLoading] = React.useState<boolean>(false);
	const [pending, setPending] = React.useState<boolean>(false);
	const [rejected, setRejected] = React.useState<boolean>(false);
	const [loadFetchData, setLoadFetchData] = React.useState<boolean>(true);
	const [biodataFromDB, setBiodataFromDB] = React.useState<Biodata | null>(
		null
	);
	const [errMessChange, setErrMessChange] = React.useState<
		Partial<ErrMessChange>
	>({});
	const [width, setWidth] = React.useState<number>(0);

	const [capturedImage, setCapturedImage] = React.useState<string | null>(
		null
	);
	const [errMessage, setErrorMessage] = React.useState<string | null>(null);
	const [santriBiodata, setsantriBiodata] =
		React.useState<BiodataState>(biodataTemplate);
	const [fatherBiodata, setFatherBiodata] = React.useState<BiodataState>(
		ortuBiodataTemplate('Ayah')
	);
	const [motherBiodata, setMotherBiodata] = React.useState<BiodataState>(
		ortuBiodataTemplate('Ibu')
	);

	const [loadingTerima, setLoadingTerima] = React.useState<boolean>(false);
	const [loadingTolak, setLoadingTolak] = React.useState<boolean>(false);
	const [modelsLoaded, setModelsLoaded] = React.useState(false);

	const alertMessage = React.useRef<string>('');

	const keys = biodataTemplate
		.filter((item) => item.id !== 'location' && item.id !== 'nomor_induk')
		.map((item) => item.id);

	const { biodata, setBiodata } = useBiodatastate();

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

	React.useEffect(() => {
		if (session?.user?.sub_role === 'pengurus') {
			if (!modelsLoaded) {
				loadModels().then(() => setModelsLoaded(true));
			}
		}
	}, [modelsLoaded, session]);

	React.useEffect(() => {
		console.log(biodata);
		setsantriBiodata(((
			prev: Array<{
				id: string;
				label: string;
				info: string;
				value?: string;
			}>
		) => {
			prev.forEach((item) => {
				item.value = (biodata as Biodata).bio_santri[
					item?.id as keyof Biodata['bio_santri']
				];
			});
			return prev;
		}) as unknown as React.SetStateAction<BiodataState>);

		setFatherBiodata(((
			prev: Array<{
				id: string;
				label: string;
				info: string;
				value?: string;
			}>
		) => {
			prev.forEach((item) => {
				item.value = (biodata as Biodata).bio_orang_tua['father'][
					item?.id as keyof Biodata['bio_orang_tua']['father']
				];
			});
			return prev;
		}) as unknown as React.SetStateAction<BiodataState>);

		setMotherBiodata(((
			prev: Array<{
				id: string;
				label: string;
				info: string;
				value?: string;
			}>
		) => {
			prev.forEach((item) => {
				item.value = (biodata as Biodata).bio_orang_tua['mother'][
					item?.id as keyof Biodata['bio_orang_tua']['mother']
				];
			});
			return prev;
		}) as unknown as React.SetStateAction<BiodataState>);
	}, [fatherBiodata, motherBiodata, santriBiodata, biodata]);

	const handleAlertChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		alertMessage.current = e.target.value;
	};

	const handleVerify = React.useCallback(
		async (e: React.MouseEvent<HTMLButtonElement>) => {
			e.preventDefault();
			let status = '';
			let alert = '';
			if ((e.target as HTMLButtonElement).name === 'terima') {
				status = 'diterima';
				setLoadingTerima(true);
			} else {
				if (alertMessage.current === '') return;
				alert = alertMessage.current;
				(
					document.querySelector('.cancel-btn') as HTMLButtonElement
				).click();
				status = 'ditolak';
				setLoadingTolak(true);
			}

			let descriptor;
			if (status === 'diterima') {
				if (!modelsLoaded) loadModels();
				descriptor = await getFaceDescriptor(
					biodata?.bio_santri['pas_foto'] as string
				);
			}

			try {
				const request = await fetch(`/api/biodata/verify`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						_id: biodata?._id,
						status_verifikasi: status,
						descriptor,
						alert,
					}),
					cache: 'no-store',
				});
			} finally {
				setLoadingTerima(false);
				setLoadingTolak(false);
				setIsOpen(false);
				setBiodata(null);
				router.back();
			}
		},
		[
			setBiodata,
			setLoadingTerima,
			setLoadingTolak,
			modelsLoaded,
			router,
			getFaceDescriptor,
			biodata,
		]
	);

	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		router.back();
		setIsOpen(false);
		setBiodata(null);
	};

	return (
		<div className="max-h-screen md:max-h-none backdrop-blur-[1px] absolute inset-0 bg-zinc-500/[0.3] flex justify-center md:p-4 overflow-y-auto">
			<div className="w-full max-h-screen flex justify-center items-center md:p-4">
				<FormModalAnimate
					drag={width >= 768}
					className="border-t bg-zinc-100 md:rounded-lg md:border-2 border-zinc-200 w-full h-full overflow-y-auto md:h-fit md:max-w-4xl"
				>
					<HiddenToVisible
						IsClassName="w-full flex flex-col p-5 items-center justify-center"
						delay={1.3}
					>
						<div
							className={`py-3.5 flex flex-col w-full flex-grow items-center justify-center`}
						>
							<div className="bg-[#0095b2]/[0.1] text-[#0095b2] p-2 mt-3 rounded-full">
								<IdCard width={40} height={40} />
							</div>
							<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
								Verifikasi Biodata
							</h1>

							<Tabs defaultValue="santri" className="w-full mt-5">
								<TabsList className="grid w-full grid-cols-2 bg-zinc-200 items-center">
									<TabsTrigger value="santri">
										Biodata Santri
									</TabsTrigger>
									<TabsTrigger value="ortu">
										Data Orang Tua
									</TabsTrigger>
								</TabsList>
								<TabsContent value="santri" asChild>
									<div className="mt-4 w-full flex flex-col max-w-5xl">
										<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
											<div className="border border-zinc-400 justify-center items-center flex flex-col row-start-1 row-span-4 bg-zinc-200 overflow-hidden rounded-lg sm:mr-4 relative">
												<div className="flex justify-center items-end relative w-full h-full">
													<NextImage
														src={
															biodata?.bio_santri
																.pas_foto as string
														}
														alt="image"
														width={200}
														height={200}
														className="w-full h-full object-cover absolute inset-0"
													/>
												</div>
											</div>

											{santriBiodata.map(
												(item, index) => {
													if (
														item.id ===
														'jenis_kelamin'
													) {
														return (
															<div
																className="flex flex-col"
																key={index}
															>
																<label className="text-zinc-600 font-semibold tracking-tight text-sm">
																	Jenis
																	Kelamin
																</label>
																<div className="relative flex items-center">
																	<RadioGroup
																		defaultValue={
																			biodata
																				?.bio_santri
																				?.jenis_kelamin
																		}
																		className="w-full flex gap-3 justify-around mt-1 text-zinc-600 border border-zinc-200 rounded-md px-4"
																	>
																		<div className="flex items-center space-x-2 py-2.5">
																			<RadioGroupItem
																				disabled={
																					true
																				}
																				value="jk_laki"
																				id="r1"
																				className="text-[#0095b2] border-2 border-[#0095b2] flex justify-center items-center"
																			/>
																			<Label htmlFor="r1">
																				Laki-Laki
																			</Label>
																		</div>
																		<div className="w-[2px] bg-zinc-200 flex items-stretch"></div>
																		<div className="flex items-center space-x-2 py-2.5">
																			<RadioGroupItem
																				disabled={
																					true
																				}
																				value="jk_pr"
																				id="r2"
																				className="text-[#0095b2] border-2 border-[#0095b2] flex justify-center items-center"
																			/>
																			<Label htmlFor="r2">
																				Perempuan
																			</Label>
																		</div>
																	</RadioGroup>
																</div>
															</div>
														);
													} else if (
														item.id ===
														'tanggal_lahir'
													) {
														return (
															<div
																className="flex flex-col"
																key={index}
															>
																<label className="text-zinc-600 font-semibold tracking-tight text-sm">
																	Tanggal
																	Lahir
																</label>
																<div className="relative flex items-center">
																	<Popover>
																		<PopoverTrigger
																			asChild
																		>
																			<Button
																				disabled={
																					true
																				}
																				variant={
																					'outline'
																				}
																				className={cn(
																					'mt-1 w-full justify-start text-left font-normal',
																					!date &&
																						'text-muted-foreground'
																				)}
																			>
																				<CalendarIcon />
																				{
																					biodata
																						?.bio_santri
																						?.tanggal_lahir
																				}
																			</Button>
																		</PopoverTrigger>
																	</Popover>
																</div>
															</div>
														);
													}
													return (
														<div
															className="flex flex-col"
															key={index}
														>
															<label
																htmlFor={
																	item.id
																}
																className="text-zinc-600 font-semibold tracking-tight text-sm"
															>
																{item.label}
															</label>
															<div className="relative flex items-center">
																<Input
																	id={item.id}
																	name={
																		item.id
																	}
																	type="text"
																	disabled={
																		true
																	}
																	readOnly={
																		true
																	}
																	value={
																		[
																			'nomor_induk',
																			'location',
																		].includes(
																			item.id
																		)
																			? biodata
																					?.santri?.[
																					item.id as keyof typeof biodata.santri
																			  ]
																			: item.value
																	}
																	className="mt-1 text-zinc-800 font-medium"
																/>
															</div>
														</div>
													);
												}
											)}
										</div>
									</div>
								</TabsContent>
								<TabsContent value="ortu">
									<div className="mt-4 w-full flex flex-col max-w-5xl">
										<h1 className="text-lg text-zinc-800 font-bold mt-6">
											Biodata Ayah
										</h1>
										<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
											{fatherBiodata.map(
												(item, index) => {
													if (item.id === 'income') {
														return (
															<div
																className="flex flex-col"
																key={index}
															>
																<label
																	htmlFor={
																		item.id
																	}
																	className="text-zinc-600 font-semibold tracking-tight text-sm"
																>
																	{item.label}
																</label>
																<DropdownMenu>
																	<DropdownMenuTrigger
																		className="mt-1"
																		asChild
																		disabled={
																			true
																		}
																	>
																		<Button
																			disabled={
																				true
																			}
																			className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
																		>
																			{
																				listIncomes.find(
																					(
																						i
																					) =>
																						i.id ===
																						item.value
																				)
																					?.label
																			}
																		</Button>
																	</DropdownMenuTrigger>
																</DropdownMenu>
															</div>
														);
													}
													if (
														item.id === 'education'
													) {
														return (
															<div
																className="flex flex-col"
																key={index}
															>
																<label
																	htmlFor={
																		item.id
																	}
																	className="text-zinc-600 font-semibold tracking-tight text-sm"
																>
																	{item.label}
																</label>
																<DropdownMenu>
																	<DropdownMenuTrigger
																		className="mt-1"
																		asChild
																		disabled={
																			true
																		}
																	>
																		<Button
																			disabled={
																				true
																			}
																			className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
																		>
																			{
																				listEducation.find(
																					(
																						i
																					) =>
																						i.id ===
																						item.value
																				)
																					?.label
																			}
																		</Button>
																	</DropdownMenuTrigger>
																</DropdownMenu>
															</div>
														);
													}
													return (
														<div
															className="flex flex-col"
															key={index}
														>
															<label
																htmlFor={
																	item.id
																}
																className="text-zinc-600 font-semibold tracking-tight text-sm"
															>
																{item.label}
															</label>
															<div className="relative flex items-center">
																<Input
																	disabled={
																		true
																	}
																	value={
																		item.value
																	}
																	id={item.id}
																	name={
																		'father_' +
																		item.id
																	}
																	type="text"
																	className="mt-1 text-zinc-800 font-medium"
																/>
															</div>
															{item.info &&
																!errMessChange[
																	item.id as keyof ErrMessChange
																] && (
																	<label className="text-zinc-500 tracking-tight text-xs mt-1">
																		{
																			item.info
																		}
																	</label>
																)}
															{errMessChange[
																item.id as keyof ErrMessChange
															] && (
																<label className="text-red-500 tracking-tight text-xs mt-1">
																	{
																		errMessChange[
																			item.id as keyof ErrMessChange
																		]
																	}
																</label>
															)}
														</div>
													);
												}
											)}
										</div>
										<h1 className="text-lg text-zinc-800 font-bold mt-6">
											Biodata Ibu
										</h1>
										<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
											{motherBiodata.map(
												(item, index) => {
													if (item.id === 'income') {
														return (
															<div
																className="flex flex-col"
																key={index}
															>
																<label
																	htmlFor={
																		item.id
																	}
																	className="text-zinc-600 font-semibold tracking-tight text-sm"
																>
																	{item.label}
																</label>
																<DropdownMenu>
																	<DropdownMenuTrigger
																		disabled={
																			true
																		}
																		className="mt-1"
																		asChild
																	>
																		<Button
																			disabled={
																				true
																			}
																			className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
																		>
																			{
																				listIncomes.find(
																					(
																						i
																					) =>
																						i.id ===
																						item.value
																				)
																					?.label
																			}
																		</Button>
																	</DropdownMenuTrigger>
																</DropdownMenu>
															</div>
														);
													}
													if (
														item.id === 'education'
													) {
														return (
															<div
																className="flex flex-col"
																key={index}
															>
																<label
																	htmlFor={
																		item.id
																	}
																	className="text-zinc-600 font-semibold tracking-tight text-sm"
																>
																	{item.label}
																</label>
																<DropdownMenu>
																	<DropdownMenuTrigger
																		className="mt-1"
																		disabled={
																			true
																		}
																		asChild
																	>
																		<Button
																			disabled={
																				true
																			}
																			className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
																		>
																			{
																				listEducation.find(
																					(
																						i
																					) =>
																						i.id ===
																						item.value
																				)
																					?.label
																			}
																		</Button>
																	</DropdownMenuTrigger>
																</DropdownMenu>
															</div>
														);
													}
													return (
														<div
															className="flex flex-col"
															key={index}
														>
															<label
																htmlFor={
																	item.id
																}
																className="text-zinc-600 font-semibold tracking-tight text-sm"
															>
																{item.label}
															</label>
															<div className="relative flex items-center">
																<Input
																	disabled={
																		true
																	}
																	value={
																		item.value
																	}
																	id={item.id}
																	name={
																		'mother_' +
																		item.id
																	}
																	type="text"
																	className="mt-1 text-zinc-800 font-medium"
																/>
															</div>
															{item.info &&
																!errMessChange[
																	item.id as keyof ErrMessChange
																] && (
																	<label className="text-zinc-500 tracking-tight text-xs mt-1">
																		{
																			item.info
																		}
																	</label>
																)}
															{errMessChange[
																item.id as keyof ErrMessChange
															] && (
																<label className="text-red-500 tracking-tight text-xs mt-1">
																	{
																		errMessChange[
																			item.id as keyof ErrMessChange
																		]
																	}
																</label>
															)}
														</div>
													);
												}
											)}
										</div>
									</div>
								</TabsContent>
							</Tabs>
							<div className="w-full flex flex-col mt-4 mb-3">
								<div className="flex gap-3 flex-col">
									{session?.user?.sub_role === 'pengurus' && (
										<div className="md:flex gap-3">
											<Button
												onClick={handleVerify}
												name="terima"
												type="button"
												className="w-full flex justify-center items-center gap-2 hover:bg-[#0095b2]/[0.8] text-zinc-100 bg-[#0095b2]"
											>
												{loadingTerima ? (
													<>
														<Loading /> Loading...
													</>
												) : (
													'Terima'
												)}
											</Button>
											<AlertDialog>
												<AlertDialogTrigger asChild>
													<Button
														type="button"
														className="mt-4 md:mt-0 w-full flex justify-center items-center gap-2 bg-red-500 text-zinc-100 hover:bg-red-400/[0.8]"
													>
														{loadingTolak ? (
															<>
																<Loading />{' '}
																Loading...
															</>
														) : (
															'Tolak'
														)}
													</Button>
												</AlertDialogTrigger>
												<AlertDialogContent className="rounded-md box-border bg-transparent border-0 shadow-none p-1.5">
													<div className="grid w-full gap-4 p-6 shadow-lg sm:rounded-lg rounded-md bg-zinc-50">
														<AlertDialogHeader>
															<AlertDialogTitle>
																Berikan Alasan
																Mengapa Anda
																Menolak Biodata
																ini
															</AlertDialogTitle>
															<textarea
																onChange={
																	handleAlertChange
																}
																name="keterangan"
																id="keterangan"
																className="resize-none placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
																placeholder="keterangan"
															></textarea>
														</AlertDialogHeader>
														<AlertDialogFooter>
															<AlertDialogCancel
																onClick={() =>
																	(alertMessage.current =
																		'')
																}
																className="cancel-btn"
															>
																Batal
															</AlertDialogCancel>
															<AlertDialogAction
																asChild
																className="bg-red-500 hover:bg-red-400"
															>
																<Button
																	onClick={
																		handleVerify
																	}
																	name="tolak"
																	type="button"
																>
																	Tolak
																</Button>
															</AlertDialogAction>
														</AlertDialogFooter>
													</div>
												</AlertDialogContent>
											</AlertDialog>
										</div>
									)}
									<Button
										type="button"
										onClick={closeModal}
										className="w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
									>
										Tutup
									</Button>
								</div>
							</div>
						</div>
					</HiddenToVisible>
				</FormModalAnimate>
			</div>
		</div>
	);
}
