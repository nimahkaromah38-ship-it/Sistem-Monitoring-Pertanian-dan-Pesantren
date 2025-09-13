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
	ArrowUpDown,
	OctagonX,
	Check,
	Clock,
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
import { id } from 'date-fns/locale';
import { set } from 'mongoose';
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
import { Select } from '@/components/ui/select';
import {
	DropdownMenu,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
	DropdownMenuContent,
} from '@/components/ui/dropdown-menu';
import { list } from 'postcss';
import { GiConsoleController } from 'react-icons/gi';
import imageCompression from 'browser-image-compression';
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

let santriBiodataTemplate: BiodataState = [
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

/*nomor_induk: string;
	address: string;
	phone: string;
	job: string;
	income: string;
	education: string;

*/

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

export default function BiodataSantri() {
	const { isOpen, setIsOpen } = useModalState();
	const { toast } = useToast();
	const router = useRouter();
	const { data: session } = useSession();
	const [date, setDate] = React.useState<Date | null>(null);
	const [name, setName] = React.useState<string>('');
	const [bio, setBio] = React.useState<Biodata['bio_santri'] | null>(null);
	const [bioOrtu, setBioOrtu] = React.useState<
		Biodata['bio_orang_tua'] | null
	>(null);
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
	const [capturedImage, setCapturedImage] = React.useState<string | null>(
		null
	);
	const [errMessage, setErrorMessage] = React.useState<string | null>(null);
	const [santriBiodata, setSantriBiodata] = React.useState<BiodataState>(
		santriBiodataTemplate
	);
	const [fatherBiodata, setFatherBiodata] = React.useState<BiodataState>(
		ortuBiodataTemplate('Ayah')
	);
	const [motherBiodata, setMotherBiodata] = React.useState<BiodataState>(
		ortuBiodataTemplate('Ibu')
	);
	const [fatherIncome, setFatherIncome] = React.useState<string>('');
	const [motherIncome, setMotherIncome] = React.useState<string>('');

	const [fatherEducation, setFatherEducation] = React.useState<string>('');
	const [motherEducation, setMotherEducation] = React.useState<string>('');

	const bioOrtuRef = React.useRef<Biodata['bio_orang_tua'] | null>(null);
	const biodataObjectId = React.useRef<string | null>(null);

	const [rejectMessage, setRejectMessage] = React.useState<string>('');
	const [loadingCompress, setLoadingCompress] =
		React.useState<boolean>(false);
	const [modelsLoaded, setModelsLoaded] = React.useState(false);

	const keys = santriBiodataTemplate
		.filter((item) => item.id !== 'location' && item.id !== 'nomor_induk')
		.map((item) => item.id);

	React.useEffect(() => {
		bioOrtuRef.current = bioOrtu;
	}, [bioOrtu]);

	React.useEffect(() => {
		async function loadModels() {
			const faceapi = await import('face-api.js');

			const MODEL_URL = '/models';
			await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
			await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
			await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
			setModelsLoaded(true);
		}
		if (!modelsLoaded) {
			loadModels();
		}
	}, [modelsLoaded]);

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		setLoadingCompress(true);
		const options = {
			maxSizeMB: 0.5,
			maxWidthOrHeight: 1024,
			useWebWorker: true,
		};

		const compressedFile = await imageCompression(file as File, options);

		if (compressedFile) {
			const reader = new FileReader();

			reader.onload = () => {
				const img = new Image();
				img.onload = async () => {
					const descriptor = await getFaceDescriptor(
						reader.result as string
					);

					if (descriptor) {
						setCapturedImage(reader.result as string);
						setBio(((prev) => ({
							...prev,
							pas_foto: reader.result as string,
						})) as React.SetStateAction<Biodata['bio_santri'] | null>);
						setLoadingCompress(false);
					} else {
						setCapturedImage(null);
						setErrMessChange((prev) => ({
							...prev,
							pas_foto: 'Tidak ada wajah terdeteksi.',
						}));
						setLoadingCompress(false);
					}
				};
				img.onerror = () => {
					setLoadingCompress(false);
					setCapturedImage(null);
					setErrMessChange((prev) => ({
						...prev,
						pas_foto: 'Pas Foto tidak sesuai',
					}));
				};
				img.src = reader.result as string;
			};

			reader.readAsDataURL(compressedFile);
		}
	};

	const handleChange = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement> | string) => {
			if (typeof e !== 'string') {
				const { name, value } = e.target;
				try {
					if (name.startsWith('father_')) {
						const new_name = name.replace('father_', '');
						switch (new_name) {
							case 'full_name':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									father: {
										...prev.father,
										full_name: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'nomor_induk':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									father: {
										...prev.father,
										nomor_induk: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'address':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									father: {
										...prev.father,
										address: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'phone':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									father: {
										...prev.father,
										phone: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'job':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									father: {
										...prev.father,
										job: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'income':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									father: {
										...prev.father,
										income: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'education':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									father: {
										...prev.father,
										education: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							default:
								break;
						}
					}

					if (name.startsWith('mother_')) {
						const new_name = name.replace('mother_', '');
						switch (new_name) {
							case 'full_name':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									mother: {
										...prev.mother,
										full_name: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'nomor_induk':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									mother: {
										...prev.mother,
										nomor_induk: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'address':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									mother: {
										...prev.mother,
										address: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'phone':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									mother: {
										...prev.mother,
										phone: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'job':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									mother: {
										...prev.mother,
										job: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'income':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									mother: {
										...prev.mother,
										income: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							case 'education':
								setBioOrtu(((
									prev: Biodata['bio_orang_tua']
								) => ({
									...prev,
									mother: {
										...prev.mother,
										education: value,
									},
								})) as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
								break;
							default:
								break;
						}
					}
					switch (name) {
						case 'full_name':
							setBio(((prev) => ({
								...prev,
								full_name: value,
							})) as React.SetStateAction<Biodata['bio_santri'] | null>);
							FullNameSchema.parse(value);
							setErrMessChange((prev) => ({
								...prev,
								full_name: null,
							}));
							break;
						case 'nisn':
							setBio(((prev) => ({
								...prev,
								nisn: value,
							})) as React.SetStateAction<Biodata['bio_santri'] | null>);
							NomorSchema.parse(value);
							setErrMessChange((prev) => ({
								...prev,
								nisn: null,
							}));
							break;
						case 'nik':
							setBio(((prev) => ({
								...prev,
								nik: value,
							})) as React.SetStateAction<Biodata['bio_santri'] | null>);
							NomorSchema.parse(value);
							setErrMessChange((prev) => ({
								...prev,
								nik: null,
							}));
							break;
						case 'tempat_lahir':
							setBio(((prev) => ({
								...prev,
								tempat_lahir: value,
							})) as React.SetStateAction<Biodata['bio_santri'] | null>);
							TempatLahirSchema.parse(value);
							setErrMessChange((prev) => ({
								...prev,
								tempat_lahir: null,
							}));
							break;

						case 'alamat':
							setBio(((prev) => ({
								...prev,
								alamat: value,
							})) as React.SetStateAction<Biodata['bio_santri'] | null>);
							AlamatSchema.parse(value);
							setErrMessChange((prev) => ({
								...prev,
								alamat: null,
							}));
							break;

						case 'wa_number':
							setBio(((prev) => ({
								...prev,
								wa_number: value || '',
							})) as React.SetStateAction<Biodata['bio_santri'] | null>);

							ValidateWhatsappNumberChangeSchema.parse(value);
							setErrMessChange(((prev) => ({
								...prev,
								wa_number: null,
							})) as React.SetStateAction<Partial<ErrMessChange>>);
							break;
						case 'email':
							setBio(((prev) => ({
								...prev,
								email: value,
							})) as React.SetStateAction<Biodata['bio_santri'] | null>);

							EmailSchema.parse(value);
							setErrMessChange((prev) => ({
								...prev,
								email: null,
							}));
							break;
						default:
							break;
					}
				} catch (e) {
					if (e instanceof z.ZodError) {
						const firstError =
							e.errors[0]?.message || 'Invalid input';
						switch (name) {
							case 'wa_number':
								setErrMessChange(((prev) => ({
									...prev,
									wa_number: firstError,
								})) as React.SetStateAction<Partial<ErrMessChange>>);
								break;
							case 'full_name':
								setErrMessChange(((prev) => ({
									...prev,
									full_name: firstError,
								})) as React.SetStateAction<Partial<ErrMessChange>>);
								break;
							case 'nisn':
								setErrMessChange(((prev) => ({
									...prev,
									nisn: firstError,
								})) as React.SetStateAction<Partial<ErrMessChange>>);
								break;
							case 'nik':
								setErrMessChange(((prev) => ({
									...prev,
									nik: firstError,
								})) as React.SetStateAction<Partial<ErrMessChange>>);
								break;
							case 'tempat_lahir':
								setErrMessChange(((prev) => ({
									...prev,
									tempat_lahir: firstError,
								})) as React.SetStateAction<Partial<ErrMessChange>>);
								break;

							case 'alamat':
								setErrMessChange(((prev) => ({
									...prev,
									alamat: firstError,
								})) as React.SetStateAction<Partial<ErrMessChange>>);
								break;
							case 'email':
								setErrMessChange(((prev) => ({
									...prev,
									email: firstError,
								})) as React.SetStateAction<Partial<ErrMessChange>>);
								break;
							default:
								break;
						}
					}
				}
			} else {
				if (e.startsWith('jk_')) {
					try {
						JenisKelaminSchema.parse(e);
						setBio(((prev) => ({
							...prev,
							jenis_kelamin: e,
						})) as React.SetStateAction<Biodata['bio_santri'] | null>);
					} catch (e) {
						if (e instanceof z.ZodError) {
							const firstError =
								e.errors[0]?.message || 'Invalid input';
							setErrMessChange(((prev) => ({
								...prev,
								jenis_kelamin: firstError,
							})) as React.SetStateAction<Partial<ErrMessChange>>);
						}
					}
				}
			}
		},
		[setBio, setErrMessChange]
	);

	const handlePostData = React.useCallback(
		async (e: React.FormEvent<HTMLFormElement>) => {
			e.preventDefault();
			if (pending) return;
			if (bio && bioOrtu) {
				setErrorMessage(null);
				setDisabled(true);
				setLoading(true);
				try {
					const result = await FormBiodataSchema.parseAsync(bio);

					const res: Response = await fetch('/api/biodata/add', {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
						},
						body: JSON.stringify({
							biodata: {
								bio_santri: result,
								bio_orang_tua: bioOrtuRef.current,
							},
							timestamp: formatDate(Date.now().toString()),
							id: biodataObjectId.current,
						}),
						cache: 'no-store',
					});
					if (res?.ok) {
						setLoading(false);
						setDisabled(false);
						biodataObjectId.current = '';
						setRejectMessage('');
						setRejected(false);
						toast({
							title: 'Berhasil menambahkan biodata.',
							description: formatTanggal(new Date(Date.now())),
						});
						fetchBiodata();
						router.refresh();
						setIsOpen(false);
					} else {
						setLoading(false);
						setDisabled(false);
						setErrorMessage('Gagal menambahkan data Santri.');
					}
					setLoading(false);
				} catch (e) {
					setLoading(false);
					setDisabled(false);
					if (e instanceof z.ZodError) {
						e.errors.forEach((err) => {
							setErrMessChange(((prev) => ({
								...prev,
								[err.path[0]]: err.message,
							})) as React.SetStateAction<Partial<ErrMessChange>>);
						});
					}
				}
			} else if (JSON.stringify(bio) !== JSON.stringify(biodataFromDB)) {
				setErrorMessage(null);
			} else {
				setErrorMessage('Biodata tidak boleh kosong');
			}
		},
		[bio]
	);

	const fetchBiodata = React.useCallback(async () => {
		setLoadFetchData(true);
		const response: Response = await fetch('/api/biodata/get', {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
			},

			cache: 'no-cache',
		});
		const result = await response.json();
		if (response?.ok) {
			const biodata: Biodata = result.data;
			biodataObjectId.current = result.data._id;
			setPending(biodata?.status_verifikasi === 'pending');

			if (biodata?.status_verifikasi === 'ditolak') {
				setRejected(true);
				setRejectMessage(biodata?.alert as string);
				console.log(biodata?.alert);
			}

			console.log({ biodata });
			setBiodataFromDB(biodata);
			setBio(biodata.bio_santri);
			setBioOrtu(biodata.bio_orang_tua);
			setCapturedImage(biodata.bio_santri.pas_foto);

			setDate(
				parse(
					biodata.bio_santri.tanggal_lahir,
					'EEEE, dd MMMM yyyy',
					new Date(),
					{
						locale: id,
					}
				)
			);

			setSantriBiodata(((
				prev: Array<{
					id: string;
					label: string;
					info: string;
					value?: string;
				}>
			) => {
				prev.forEach((item) => {
					item.value = biodata[item?.id as keyof Biodata];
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
					item.value = biodata[item?.id as keyof Biodata];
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
					item.value = biodata[item?.id as keyof Biodata];
				});
				return prev;
			}) as unknown as React.SetStateAction<BiodataState>);

			setFatherIncome(biodata.bio_orang_tua.father.income);
			setMotherIncome(biodata.bio_orang_tua.mother.income);
			setFatherEducation(biodata.bio_orang_tua.father.education);
			setMotherEducation(biodata.bio_orang_tua.mother.education);

			setLoadFetchData(false);
		} else if (response.status === 400) {
			setLoadFetchData(false);
			setBiodataFromDB(null);
		} else {
			setBiodataFromDB(null);
		}
	}, [setBiodataFromDB]);

	React.useEffect(() => {
		setBioOrtu(((prev: Biodata['bio_orang_tua']) => ({
			...prev,
			father: {
				...prev?.father,
				income: fatherIncome,
			},
		})) as unknown as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
	}, [fatherIncome]);

	React.useEffect(() => {
		setBioOrtu(((prev: Biodata['bio_orang_tua']) => ({
			...prev,
			mother: {
				...prev?.mother,
				income: motherIncome,
			},
		})) as unknown as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
	}, [motherIncome]);

	React.useEffect(() => {
		setBioOrtu(((prev: Biodata['bio_orang_tua']) => ({
			...prev,
			father: {
				...prev?.father,
				education: fatherEducation,
			},
		})) as unknown as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
	}, [fatherEducation]);

	React.useEffect(() => {
		setBioOrtu(((prev: Biodata['bio_orang_tua']) => ({
			...prev,
			mother: {
				...prev?.mother,
				education: motherEducation,
			},
		})) as unknown as React.SetStateAction<Biodata['bio_orang_tua'] | null>);
	}, [motherEducation]);

	React.useEffect(() => {
		if (!biodataFromDB) {
			setBio(((prev: Biodata) => ({
				...prev,
				jenis_kelamin: 'jk_laki',
			})) as unknown as React.SetStateAction<Biodata['bio_santri'] | null>);
		}
	}, [biodataFromDB]);

	React.useEffect(() => {
		if (
			bio &&
			!('full_name' in (bio as Biodata['bio_santri'])) &&
			(session?.user as Santri)?.full_name
		) {
			const full_name = (session?.user as Santri)?.full_name as string;
			setBio(((prev: Biodata) => ({
				...prev,
				full_name,
			})) as unknown as React.SetStateAction<Biodata['bio_santri'] | null>);
		}
	}, [bio, (session?.user as Santri)?.full_name]);

	React.useEffect(() => {
		if (date !== null) {
			try {
				const formattedDate = format(date, 'EEEE, dd MMMM yyyy', {
					locale: id,
				});
				TanggalLahirSchema.parse(formattedDate);
				setBio(((prev: Biodata) => ({
					...prev,
					tanggal_lahir: formattedDate,
				})) as unknown as React.SetStateAction<Biodata['bio_santri'] | null>);
				setErrMessChange((prev) => ({
					...prev,
					tanggal_lahir: null,
				}));
			} catch (e) {
				if (e instanceof z.ZodError) {
					const firstError = e.errors[0]?.message || 'Invalid input';
					setErrMessChange(((prev) => ({
						...prev,
						tanggal_lahir: firstError,
					})) as React.SetStateAction<Partial<ErrMessChange>>);
				}
			}
		}
	}, [date]);

	React.useEffect(() => {
		const bt = [
			{
				id: 'pas_foto',
				label: 'Pas Foto',
				info: '',
			},
			...santriBiodataTemplate,
		];
		const is_key = bt
			.filter(
				(item) => item.id !== 'location' && item.id !== 'nomor_induk'
			)
			.map((item) => item.id);
		const isKeyMatch =
			JSON.stringify(is_key.sort()) ===
			JSON.stringify(Object.keys(bio || {}).sort());
		const hasEmptyValue = Object.values(bio || {}).some(
			(item) => item === ''
		);

		const hasEmptyOrtuValue = Object.values(bioOrtu || {}).some((item) =>
			Object.values(item).some((value) => value === '')
		);

		if (
			isKeyMatch &&
			!hasEmptyValue &&
			capturedImage &&
			!hasEmptyOrtuValue
		) {
			setDisabled(false);
		} else {
			setDisabled(true);
		}
	}, [bio, capturedImage, bioOrtu]);

	React.useEffect(() => {
		if (!biodataFromDB) {
			fetchBiodata();
		}
	}, [biodataFromDB]);

	React.useEffect(() => {
		const isBioChanged =
			JSON.stringify(bio) !== JSON.stringify(biodataFromDB?.bio_santri) ||
			JSON.stringify(bioOrtu) !==
				JSON.stringify(biodataFromDB?.bio_orang_tua);

		if (biodataFromDB) {
			if (isBioChanged) {
				setDisabled(false);
			} else {
				setDisabled(true);
			}
		}
	}, [bio, bioOrtu, biodataFromDB]);

	return (
		<div
			className={`py-3.5 flex flex-col w-full flex-grow ${
				isOpen ? 'max-h-screen overflow-y-hidden' : ''
			}`}
		>
			<h1 className="flex gap-2 items-center text-base md:text-lg text-zinc-800 font-bold">
				<IdCard width={20} height={20} className="text-[#0095b2]" />{' '}
				Biodata{' '}
				{session?.user?.sub_role === 'pengurus' ? 'Pengurus' : 'Santri'}
			</h1>
			<p className="text-xs md:text-sm text-zinc-600 mt-2">
				Data Absensi Santri akan muncul dibawah jika ada agenda yang
				akan dilaksanakan di lokasi ini. Anda dapat memverifikasi
				absensi dari para Santri
			</p>

			<form onSubmit={handlePostData} className="w-full mt-5">
				<Tabs defaultValue="santri" className="w-full mt-5">
					<TabsList className="grid w-full grid-cols-2 bg-zinc-100 max-w-md items-center border border-zinc-300">
						<TabsTrigger value="santri">
							Biodata{' '}
							{session?.user?.sub_role === 'pengurus'
								? 'Pengurus'
								: 'Santri'}
						</TabsTrigger>
						<TabsTrigger value="ortu">
							Biodata Orang Tua
						</TabsTrigger>
					</TabsList>
					{rejected && rejectMessage && (
						<div className="flex flex-wrap items-center gap-2 mt-4 w-full px-5 py-4 bg-red-500/[0.15] text-red-500 text-sm border border-red-500 rounded-md max-w-5xl">
							<span className="font-bold flex items-center gap-2">
								<OctagonX width={20} height={20} /> Biodata
								ditolak dengan alasan :{' '}
							</span>
							{rejectMessage}
						</div>
					)}

					{biodataFromDB?.status_verifikasi === 'diterima' && (
						<div className="gap-2 mt-4 w-full px-5 py-4 bg-[#0095b2]/[0.15] text-[#0095b2] text-sm border border-[#0095b2] rounded-md max-w-5xl">
							<span className="font-bold flex items-center gap-2">
								<Check width={20} height={20} /> Biodata ini
								telah diverifikasi pengurus
							</span>
						</div>
					)}

					{biodataFromDB?.status_verifikasi === 'pending' && (
						<div className="gap-2 mt-4 w-full px-5 py-4 bg-amber-500/[0.15] text-amber-500 text-sm border border-amber-500 rounded-md max-w-5xl">
							<span className="font-bold flex items-center gap-2">
								<Clock width={20} height={20} /> Menunggu
								verifikasi dari pengurus
							</span>
						</div>
					)}

					<TabsContent value="santri" asChild>
						{loadFetchData ? (
							<div className="mt-4 w-full flex flex-col max-w-5xl">
								<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
									<Skeleton className="justify-center items-center flex flex-col row-start-1 row-span-4 overflow-hidden rounded-lg relative"></Skeleton>
									{Array(11)
										.fill(0)
										.map((_, index) => (
											<Skeleton
												className="flex flex-col py-4"
												key={index}
											></Skeleton>
										))}
								</div>
							</div>
						) : (
							<div className="mt-4 w-full flex flex-col max-w-5xl">
								<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
									<div className="border border-zinc-400 justify-center items-center flex flex-col row-start-1 row-span-4 bg-zinc-200 overflow-hidden rounded-lg sm:mr-4 relative">
										{capturedImage && (
											<div className="flex justify-center items-end relative w-full h-full min-h-56">
												<NextImage
													src={capturedImage}
													alt="image"
													width={200}
													height={200}
													className="min-h-56 w-full h-full object-cover absolute inset-0"
												/>
												<div className=" bottom-0 p-3 bg-transparent w-full">
													<Button
														disabled={pending}
														type="button"
														className="flex items-center gap-2 w-full text-zinc-400 border border-zinc-400 bg-zinc-700/[0.1] backdrop-blur hover:bg-zinc-700/[0.2] focus:bg-zinc-700/[0.2] active:bg-zinc-700/[0.2] rounded-sm"
														onClick={(e) => {
															e.preventDefault();
															if (pending) return;
															setCapturedImage(
																null
															);
														}}
													>
														<ArrowDownUp />
														Ganti
													</Button>
												</div>
											</div>
										)}
										{loadingCompress && (
											<>
												<Skeleton className="flex-grow h-full w-full flex justify-center items-center flex-col p-3"></Skeleton>
											</>
										)}
										{!capturedImage && !loadingCompress && (
											<>
												<div className="flex justify-center items-center flex-col p-3">
													<SquareUser
														width={100}
														height={100}
														className="text-zinc-400"
													/>
													<label
														htmlFor="foto"
														className="mt-3 text-center border border-zinc-400 text-zinc-500 px-4 cursor-pointer font-semibold text-sm rounded-sm"
													>
														Tambahkan Pas Foto
													</label>
													<input
														id="foto"
														name="foto"
														type="file"
														accept=".jpg, .png, .jpeg"
														className="hidden"
														onChange={
															handleFileChange
														}
													/>
													<p className="text-center text-xs text-zinc-500 mt-2">
														Pastikan foto anda
														terlihat jelas wajahnya
													</p>
												</div>
												{errMessChange['pas_foto'] && (
													<label className="text-red-500 tracking-tight text-xs mt-1">
														{
															errMessChange[
																'pas_foto'
															]
														}
													</label>
												)}
											</>
										)}
									</div>

									{santriBiodata.map((item, index) => {
										if (item.id === 'jenis_kelamin') {
											return (
												<div
													className="flex flex-col"
													key={index}
												>
													<label className="text-zinc-600 font-semibold tracking-tight text-sm">
														Jenis Kelamin
													</label>
													<div className="relative flex items-center">
														<RadioGroup
															onValueChange={
																handleChange
															}
															defaultValue={
																'value' in item
																	? bio?.[
																			item
																				.id
																	  ]
																	: 'jk_laki'
															}
															className="w-full flex gap-3 justify-around mt-1 text-zinc-600 border border-zinc-200 rounded-md px-4"
														>
															<div className="flex items-center space-x-2 py-2.5">
																<RadioGroupItem
																	disabled={
																		pending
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
																		pending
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
										} else if (
											item.id === 'tanggal_lahir'
										) {
											return (
												<div
													className="flex flex-col"
													key={index}
												>
													<label className="text-zinc-600 font-semibold tracking-tight text-sm">
														Tanggal Lahir
													</label>
													<div className="relative flex items-center">
														<Popover>
															<PopoverTrigger
																asChild
															>
																<Button
																	disabled={
																		pending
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
																	{date ? (
																		format(
																			date,
																			'EEEE, dd MMMM yyyy',
																			{
																				locale: id,
																			}
																		)
																	) : (
																		<span>
																			Pilih
																			Tanggal
																		</span>
																	)}
																</Button>
															</PopoverTrigger>
															<PopoverContent
																className="w-auto p-0"
																align="start"
															>
																<Calendar
																	mode="single"
																	selected={
																		date as Date
																	}
																	onSelect={
																		setDate as SelectSingleEventHandler
																	}
																	initialFocus
																	lang="id"
																	locale={id}
																/>
															</PopoverContent>
														</Popover>
													</div>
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
										return (
											<div
												className="flex flex-col"
												key={index}
											>
												<label
													htmlFor={item.id}
													className="text-zinc-600 font-semibold tracking-tight text-sm"
												>
													{item.label}
												</label>
												<div className="relative flex items-center">
													<Input
														onChange={handleChange}
														id={item.id}
														name={item.id}
														type={
															[
																'nomor_induk',
																'nik',
																'nisn',
															].includes(item.id)
																? 'number'
																: 'text'
														}
														disabled={
															[
																'nomor_induk',
																'location',
															].includes(
																item.id
															) || pending
														}
														readOnly={[
															'nomor_induk',
															'location',
														].includes(item.id)}
														value={
															[
																'nomor_induk',
																'location',
																'full_name',
															].includes(item.id)
																? bio?.[
																		item.id as keyof Biodata['bio_santri']
																  ] ||
																  (
																		session?.user as Santri
																  )?.[
																		item.id as keyof Santri
																  ]
																: bio?.[
																		item.id as keyof Biodata['bio_santri']
																  ] || ''
														}
														className="mt-1 text-zinc-800 font-medium"
													/>
												</div>
												{item.info &&
													!errMessChange[
														item.id as keyof ErrMessChange
													] && (
														<label className="text-zinc-500 tracking-tight text-xs mt-1">
															{item.info}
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
									})}
								</div>
							</div>
						)}
					</TabsContent>
					<TabsContent value="ortu">
						{loadFetchData || !modelsLoaded ? (
							<div className="mt-4 w-full flex flex-col max-w-5xl">
								<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
									{Array(11)
										.fill(0)
										.map((_, index) => (
											<Skeleton
												className="flex flex-col py-4"
												key={index}
											></Skeleton>
										))}
								</div>
							</div>
						) : (
							<div className="mt-4 w-full flex flex-col max-w-5xl">
								<h1 className="text-lg text-zinc-800 font-bold mt-6">
									Biodata Ayah
								</h1>
								<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
									{fatherBiodata.map((item, index) => {
										if (item.id === 'income') {
											return (
												<div
													className="flex flex-col"
													key={index}
												>
													<label
														htmlFor={item.id}
														className="text-zinc-600 font-semibold tracking-tight text-sm"
													>
														{item.label}
													</label>
													<DropdownMenu>
														<DropdownMenuTrigger
															className="mt-1"
															asChild
															disabled={pending}
														>
															<Button
																disabled={
																	pending
																}
																className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
															>
																<ArrowUpDown />{' '}
																{fatherIncome
																	? listIncomes.find(
																			(
																				i
																			) =>
																				i.id ===
																				fatherIncome
																	  )?.label
																	: 'Penghasilan Ayah'}
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent className="bg-zinc-50 text-zinc-600">
															<DropdownMenuRadioGroup
																value={
																	item.value ||
																	fatherIncome
																}
																onValueChange={
																	setFatherIncome
																}
															>
																{listIncomes.map(
																	(
																		item,
																		index
																	) => (
																		<DropdownMenuRadioItem
																			value={
																				item.id
																			}
																			key={
																				index
																			}
																		>
																			{
																				item.label
																			}
																		</DropdownMenuRadioItem>
																	)
																)}
															</DropdownMenuRadioGroup>
														</DropdownMenuContent>
													</DropdownMenu>
												</div>
											);
										}
										if (item.id === 'education') {
											return (
												<div
													className="flex flex-col"
													key={index}
												>
													<label
														htmlFor={item.id}
														className="text-zinc-600 font-semibold tracking-tight text-sm"
													>
														{item.label}
													</label>
													<DropdownMenu>
														<DropdownMenuTrigger
															className="mt-1"
															asChild
															disabled={pending}
														>
															<Button
																disabled={
																	pending
																}
																className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
															>
																<ArrowUpDown />{' '}
																{fatherEducation
																	? listEducation.find(
																			(
																				i
																			) =>
																				i.id ===
																				fatherEducation
																	  )?.label
																	: 'Pendidikan terakhir Ayah'}
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent className="bg-zinc-50 text-zinc-600">
															<DropdownMenuRadioGroup
																value={
																	item.value ||
																	fatherEducation
																}
																onValueChange={
																	setFatherEducation
																}
															>
																{listEducation.map(
																	(
																		item,
																		index
																	) => (
																		<DropdownMenuRadioItem
																			value={
																				item.id
																			}
																			key={
																				index
																			}
																		>
																			{
																				item.label
																			}
																		</DropdownMenuRadioItem>
																	)
																)}
															</DropdownMenuRadioGroup>
														</DropdownMenuContent>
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
													htmlFor={item.id}
													className="text-zinc-600 font-semibold tracking-tight text-sm"
												>
													{item.label}
												</label>
												<div className="relative flex items-center">
													<Input
														onChange={handleChange}
														disabled={pending}
														value={
															bioOrtu?.father[
																item.id as keyof Biodata['bio_orang_tua']['father']
															] || ''
														}
														id={item.id}
														name={
															'father_' + item.id
														}
														type={
															[
																'nomor_induk',
															].includes(item.id)
																? 'number'
																: 'text'
														}
														className="mt-1 text-zinc-800 font-medium"
													/>
												</div>
												{item.info &&
													!errMessChange[
														item.id as keyof ErrMessChange
													] && (
														<label className="text-zinc-500 tracking-tight text-xs mt-1">
															{item.info}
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
									})}
								</div>
								<h1 className="text-lg text-zinc-800 font-bold mt-6">
									Biodata Ibu
								</h1>
								<div className="grid w-full sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6">
									{motherBiodata.map((item, index) => {
										if (item.id === 'income') {
											return (
												<div
													className="flex flex-col"
													key={index}
												>
													<label
														htmlFor={item.id}
														className="text-zinc-600 font-semibold tracking-tight text-sm"
													>
														{item.label}
													</label>
													<DropdownMenu>
														<DropdownMenuTrigger
															disabled={pending}
															className="mt-1"
															asChild
														>
															<Button
																disabled={
																	pending
																}
																className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
															>
																<ArrowUpDown />{' '}
																{motherIncome
																	? listIncomes.find(
																			(
																				i
																			) =>
																				i.id ===
																				motherIncome
																	  )?.label
																	: 'Penghasilan Ibu'}
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent className="bg-zinc-50 text-zinc-600">
															<DropdownMenuRadioGroup
																value={
																	item.value ||
																	motherIncome
																}
																onValueChange={
																	setMotherIncome
																}
															>
																{listIncomes.map(
																	(
																		items,
																		index
																	) => (
																		<DropdownMenuRadioItem
																			value={
																				items.id
																			}
																			key={
																				index
																			}
																		>
																			{
																				items.label
																			}
																		</DropdownMenuRadioItem>
																	)
																)}
															</DropdownMenuRadioGroup>
														</DropdownMenuContent>
													</DropdownMenu>
												</div>
											);
										}
										if (item.id === 'education') {
											return (
												<div
													className="flex flex-col"
													key={index}
												>
													<label
														htmlFor={item.id}
														className="text-zinc-600 font-semibold tracking-tight text-sm"
													>
														{item.label}
													</label>
													<DropdownMenu>
														<DropdownMenuTrigger
															className="mt-1"
															disabled={pending}
															asChild
														>
															<Button
																disabled={
																	pending
																}
																className="bg-transparent p-2 rounded-md hover:bg-zinc-200 outline-none shadow-none text-zinc-500 border border-zinc-200 pr-2"
															>
																<ArrowUpDown />{' '}
																{motherEducation
																	? listEducation.find(
																			(
																				i
																			) =>
																				i.id ===
																				motherEducation
																	  )?.label
																	: 'Pendidikan terakhir Ibu'}
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent className="bg-zinc-50 text-zinc-600">
															<DropdownMenuRadioGroup
																value={
																	item.value ||
																	motherEducation
																}
																onValueChange={
																	setMotherEducation
																}
															>
																{listEducation.map(
																	(
																		items,
																		index
																	) => (
																		<DropdownMenuRadioItem
																			value={
																				items.id
																			}
																			key={
																				index
																			}
																		>
																			{
																				items.label
																			}
																		</DropdownMenuRadioItem>
																	)
																)}
															</DropdownMenuRadioGroup>
														</DropdownMenuContent>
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
													htmlFor={item.id}
													className="text-zinc-600 font-semibold tracking-tight text-sm"
												>
													{item.label}
												</label>
												<div className="relative flex items-center">
													<Input
														onChange={handleChange}
														disabled={pending}
														value={
															bioOrtu?.mother[
																item.id as keyof Biodata['bio_orang_tua']['mother']
															] || ''
														}
														id={item.id}
														name={
															'mother_' + item.id
														}
														type={
															[
																'nomor_induk',
															].includes(item.id)
																? 'number'
																: 'text'
														}
														className="mt-1 text-zinc-800 font-medium"
													/>
												</div>
												{item.info &&
													!errMessChange[
														item.id as keyof ErrMessChange
													] && (
														<label className="text-zinc-500 tracking-tight text-xs mt-1">
															{item.info}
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
									})}
								</div>
							</div>
						)}
					</TabsContent>
				</Tabs>
				<div className="flex flex-col w-full mt-4 max-w-5xl">
					<Button
						disabled={disabled}
						type="submit"
						className="w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
					>
						{!loading ? (
							<>
								{pending ? (
									'Menunggu Verifikasi'
								) : (
									<>
										<Book /> Simpan
									</>
								)}
							</>
						) : (
							<>
								<Loading /> Menyimpan ...
							</>
						)}
					</Button>
				</div>
			</form>
		</div>
	);
}

export const dynamic = 'force-dynamic';
