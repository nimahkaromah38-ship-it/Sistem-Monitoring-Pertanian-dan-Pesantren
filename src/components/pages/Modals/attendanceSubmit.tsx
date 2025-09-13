'use client';

import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { formatTanggal } from '@/services/time';
import {
	Trash,
	CircleX,
	Image as ImageIcon,
	Hand,
	Frown,
	Handshake,
	Camera,
	MapPin,
	CircleCheck,
	ImageOff,
} from 'lucide-react';
import HiddenToVisible from '@/components/framer/hiddenToVisible';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { z } from 'zod';
import FormModalAnimate from '@/components/framer/FormModal';
import Loading from '@/components/loading';
import { useModalState, useScheduleInfoState } from '@/lib/zustand';
import * as React from 'react';
import type { Attendance, StatusAbsen, DailySchedule } from '@/types';
import NextImage from 'next/image';
import { KeteranganAbsenSchema } from '@/lib/zod';
import { set, type Types } from 'mongoose';
import CryptoJS from 'crypto-js';
import type { Biodata } from '@/types';
import { formatDate } from '@/services/time';
import type { TNetInput } from 'face-api.js';
import imageCompression from 'browser-image-compression';
import { Skeleton } from '@/components/ui/skeleton';

const loadImage = (base64: string): Promise<HTMLImageElement> => {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.src = base64;
		img.onload = () => resolve(img);
		img.onerror = (err) => reject(err);
	});
};

const getFaceDescriptor = async (base64: string): Promise<Float32Array> => {
	const image = await loadImage(base64);
	const faceapi = await import('face-api.js');
	const detection = await faceapi
		.detectSingleFace(image, new faceapi.TinyFaceDetectorOptions())
		.withFaceLandmarks()
		.withFaceDescriptor();

	if (!detection) {
		throw new Error('Wajah tidak terdeteksi pada gambar');
	}
	return detection.descriptor;
};

export default function Modal() {
	const { setIsOpen } = useModalState();
	const { scheduleInfo, setScheduleInfo } = useScheduleInfoState();
	const { data: session } = useSession();
	const { toast } = useToast();
	const [width, setWidth] = React.useState<number>(0);
	const [errorMessage, setErrorMessage] = React.useState<null | string>(null);
	const [loadingMessage, setLoadingMessage] = React.useState<null | string>(
		null
	);
	const [disabled, setDisabled] = React.useState<boolean>(true);
	const [load_2, setLoad_2] = React.useState<boolean>(false);
	const [attStatus, setAttStatus] = React.useState<
		'hadir' | 'izin' | 'sakit'
	>('hadir');
	const videoRef = React.useRef<HTMLVideoElement>(null);
	const canvasRef = React.useRef<HTMLCanvasElement>(null);
	const canvasRef2 = React.useRef<HTMLCanvasElement>(null);
	const [capturedImage, setCapturedImage] = React.useState<string | null>(
		null
	);
	const [isSuporeted, setIsSuporeted] = React.useState<boolean>(false);
	const router = useRouter();
	const [location, setLocation] = React.useState<{
		latitude: number;
		longitude: number;
	} | null>(null);
	const [geoError, setGeoError] = React.useState<string | null>(null);
	const [supportedLoc, setSupportedLoc] = React.useState<boolean>(false);

	const [keteranganMessage, setKeterangan] = React.useState<string | null>(
		null
	);
	const [modelsLoaded, setModelsLoaded] = React.useState(false);
	const [facesFromDB, setFacesFromDB] = React.useState<Biodata[]>([]);
	const [fileInput, setFileInput] = React.useState<boolean>(true);
	const [statusRecognition, setStatusRecognition] =
		React.useState<boolean>(false);
	const [loadingCompress, setLoadingCompress] =
		React.useState<boolean>(false);
	const [descriptorFromDB, setDescriptorFromDB] = React.useState<
		Float32Array | number[] | null
	>(null);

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
		async function loadModels() {
			setLoadingMessage('Memuat Scanner Wajah...');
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

	React.useEffect(() => {
		if (!modelsLoaded) return;

		async function loadDescriptors() {
			setLoadingMessage('Memuat Data Wajah...');
			const response = await fetch('/api/attendance/get/faces_data', {
				method: 'GET',
			});
			if (!response.ok) {
				setErrorMessage('Gagal memuat data wajah');
				setLoadingMessage(null);
				return;
			}
			const res = await response.json();
			setLoadingMessage(null);

			setFileInput(false);

			let arrayDescriptor: number[] = [];
			for (const i in res.data.descriptor) {
				arrayDescriptor.push(res.data.descriptor[i]);
			}
			setDescriptorFromDB(new Float32Array(arrayDescriptor));
		}
		loadDescriptors();
	}, [modelsLoaded]);

	const detectAndCompare = async (base64?: string) => {
		if (
			modelsLoaded ||
			videoRef.current != null ||
			capturedImage ||
			facesFromDB.length !== 0
		) {
			if (!isSuporeted) setLoadingMessage('Memvalidasi Wajah...');

			let input;

			if (isSuporeted && videoRef.current) input = videoRef.current;

			if (!isSuporeted && base64) {
				input = await loadImage(base64 as string);
			}
			const faceapi = await import('face-api.js');

			const detection = await faceapi
				.detectSingleFace(
					input as TNetInput,
					new faceapi.TinyFaceDetectorOptions()
				)
				.withFaceLandmarks()
				.withFaceDescriptor();

			if (detection) {
				const queryDescriptor = detection.descriptor;
				let minDistance = Infinity;
				let matchedFace: Biodata | null = null;

				if (descriptorFromDB) {
					console.log(descriptorFromDB);
					console.log(queryDescriptor);
					const distance = faceapi.euclideanDistance(
						queryDescriptor,
						descriptorFromDB
					);

					if (distance < minDistance) {
						minDistance = distance;
					}
				}

				if (minDistance < 0.38) {
					setStatusRecognition(true);
					setErrorMessage(null);
					if (!isSuporeted) setLoadingMessage(null);
				} else {
					setStatusRecognition(false);
					setErrorMessage('Tidak ada wajah yang dikenali');
					if (!isSuporeted) {
						setCapturedImage(null);
						setLoadingMessage(null);
					}
				}
			} else {
				setStatusRecognition(false);
				setErrorMessage('Tidak ada wajah yang terdeteksi');
				if (!isSuporeted) {
					setCapturedImage(null);
					setLoadingMessage(null);
				}
			}
		}
	};

	const handleValueChange = (value: string) => {
		setAttStatus(value as 'hadir' | 'izin' | 'sakit');
		setErrorMessage(null);
		setKeterangan(null);
		startWebcam();
	};

	const captureImage = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		const video = videoRef.current;
		const canvas = canvasRef.current;
		if (video && canvas) {
			canvas.width = video.videoWidth;
			canvas.height = video.videoHeight;
			const ctx = canvas.getContext('2d');

			ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

			const imageData = canvas.toDataURL('image/png');
			setCapturedImage(imageData);
			setStatusRecognition(false);
		}
	};

	const startWebcam = () => {
		if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
			navigator.mediaDevices
				.getUserMedia({
					video: true,
				})
				.then((stream) => {
					setIsSuporeted(true);
					if (videoRef.current) {
						videoRef.current.srcObject = stream;
					}
				})
				.catch((error) => {
					setIsSuporeted(false);
				});
		} else {
			setIsSuporeted(false);
		}
	};

	const stopWebcam = () => {
		if (
			videoRef.current &&
			videoRef.current.srcObject instanceof MediaStream
		) {
			videoRef.current.srcObject
				.getTracks()
				.forEach((track) => track.stop());
			videoRef.current.srcObject = null;
			videoRef.current.pause();
		}
	};

	const getGeoLocation = () => {
		if ('geolocation' in navigator) {
			navigator.geolocation.getCurrentPosition(
				(position) => {
					const { latitude, longitude } = position.coords;
					setLocation({ latitude, longitude });
					setSupportedLoc(true);
				},
				(error) => {
					console.error('Error getting geolocation:', error);
					setGeoError(error.message);
					setDisabled(true);
					setSupportedLoc(false);
				}
			);
		} else {
			setGeoError('Geolocation tidak didukung oleh browser ini');
			setDisabled(true);
			setSupportedLoc(false);
		}
	};

	const closeModal = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		stopWebcam();
		router.back();
		setIsOpen(false);
		setScheduleInfo(null);
	};

	React.useEffect(() => {
		window.onload = () => {
			startWebcam();
		};

		return () => {
			stopWebcam();
		};
	}, []);

	React.useEffect(() => {
		if (
			videoRef.current &&
			attStatus === 'hadir' &&
			descriptorFromDB &&
			modelsLoaded
		) {
			const interval = setInterval(() => {
				detectAndCompare();
				console.log('start detection');
			}, 2000);
			return () => clearInterval(interval);
		}
	}, [modelsLoaded, facesFromDB, videoRef.current, attStatus]);

	React.useEffect(() => {
		getGeoLocation();
		if (attStatus === 'hadir') {
			startWebcam();
		}
		if (attStatus !== 'hadir') {
			stopWebcam();
			setLoadingMessage(null);
			setErrorMessage(null);
		}

		return () => {
			stopWebcam();
		};
	}, [attStatus]);

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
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
				img.onload = () => {
					setCapturedImage(reader.result as string);
					setErrorMessage(null);
					setLoadingCompress(false);
					detectAndCompare(reader.result as string);
				};
				img.onerror = () => {
					setCapturedImage(null);
					setLoadingCompress(false);
				};
				img.src = reader.result as string;
			};

			reader.readAsDataURL(compressedFile);
		}
	};

	const HandleKeteranganChange = (
		e: React.ChangeEvent<HTMLTextAreaElement>
	) => {
		try {
			const parsed = KeteranganAbsenSchema.parse(e.target.value);
			setKeterangan(null);
		} catch (err) {
			if (err instanceof z.ZodError) {
				setKeterangan(JSON.parse(err.message)[0].message);
			}
		}
	};

	const handleSubmitAtt = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		interface FormData extends EventTarget {
			keterangan: HTMLTextAreaElement;
		}

		try {
			if (location) {
				let dokumentasi;

				const payload: { data: Attendance; timestamp: string } = {
					data: {
						santri: session?.user?._id as Types.ObjectId,
						jadwal: {
							time:
								scheduleInfo?.waktu_mulai +
								' - ' +
								scheduleInfo?.waktu_selesai,
							title: scheduleInfo?.judul_kegiatan as string,
							desc: scheduleInfo?.deskripsi_kegiatan as string,
							location: scheduleInfo?.lokasi_kegiatan as string,
							_id: CryptoJS.AES.encrypt(
								scheduleInfo?._id as string,
								session?.user?._id as string
							).toString(),
						} as DailySchedule,
						waktu_absen: new Date(Date.now()),
						status_absen: attStatus as StatusAbsen,
						location,
					} as Attendance,
					timestamp: formatDate(Date.now().toString()),
				};
				if (attStatus === 'hadir') {
					if (capturedImage) {
						setLoad_2(true);
						dokumentasi = capturedImage;
						payload.data.dokumentasi = dokumentasi;
					} else {
						setErrorMessage('Mohon input dokumentasi absensi.');
						setLoad_2(false);
						return;
					}
				} else {
					const keterangan = (e.target as FormData)?.keterangan;
					if (keterangan && keterangan.value) {
						payload.data.keterangan = (
							e.target as FormData
						)?.keterangan.value;
						setLoad_2(true);
					} else {
						setKeterangan('Mohon input keterangan ' + attStatus);
						keterangan.focus();
						return;
					}
				}
				const response = await fetch('/api/attendance/submit', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(payload),
					cache: 'no-store',
				});
				const resultFetch = await response.json();
				if (response?.ok) {
					setLoad_2(false);
					toast({
						title: `Berhasil melakukan Absensi.`,
						description: formatTanggal(new Date(Date.now())),
					});
					await fetch('/api/revalidate', {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
						},
						body: JSON.stringify({
							tag: 'get_attendance_by_id',
						}),
					});
					router.back();
					router.refresh();
					setIsOpen(false);
				} else {
					setLoad_2(false);
					setErrorMessage(`Error: ${resultFetch.message.message}`);
				}
			} else {
				setErrorMessage(
					'Lokasi tidak dizinkan. Silahkan izinkan lokasi terlebih dahulu.'
				);
				setLoad_2(false);
				return;
			}
		} catch (e) {
			setLoad_2(false);
			setErrorMessage(`Error: ${e}`);
		}
	};

	return (
		<div className="max-h-screen md:max-h-none backdrop-blur-[1px] absolute inset-0 bg-zinc-500/[0.3] flex justify-center md:p-4">
			<div className="w-full max-h-screen flex justify-center items-center md:p-4">
				<FormModalAnimate
					drag={width >= 768}
					className="border-t bg-zinc-100 md:rounded-lg md:border-2 border-zinc-200 w-full h-full md:h-fit md:max-w-md"
				>
					<HiddenToVisible
						IsClassName="w-full flex flex-col p-5 items-center justify-center"
						delay={1.3}
					>
						{supportedLoc ? (
							<>
								<div className="bg-[#0095b2]/[0.1] text-[#0095b2] p-2 mt-3 rounded-full">
									<Hand width={40} height={40} />
								</div>
								<h1 className="text-zinc-800 font-semibold tracking-tight text-lg md:text-xl mt-3">
									Submit Absensi
								</h1>
								<p className="px-2 text-center text-xs md:text-sm text-zinc-500">
									Lakukan Absensi dengan sejujur mungkin,
									(Absensi Anda akan di review oleh pengurus)
								</p>
								{errorMessage && (
									<p className="text-red-500 font-semibold text-sm mt-3 px-3 flex items-center gap-2">
										<CircleX width={22} height={22} />{' '}
										{errorMessage}
									</p>
								)}
								{statusRecognition && (
									<p className="text-[#0095b2] font-semibold text-sm mt-3 px-3 flex items-center gap-2">
										<CircleCheck width={22} height={22} />{' '}
										{isSuporeted
											? 'Wajah Anda Valid silahkan ambil gambar dokumentasi'
											: 'Wajah Anda Valid silahkan submit absensi'}
									</p>
								)}
								{loadingMessage && (
									<div className="text-[#0095b2] font-semibold text-sm mt-3 px-3 flex items-center gap-2">
										<Loading color="fill-[#0095b2]" />{' '}
										{loadingMessage}
									</div>
								)}
								<form
									noValidate
									onSubmit={handleSubmitAtt}
									className="w-full flex flex-col p-2 lg:p-5"
								>
									<div className="w-full flex flex-col md:flex-row mt-5 gap-2 md:gap-4">
										<div className="w-full flex flex-col">
											<div className="flex flex-col relative">
												<Tabs
													defaultValue="hadir"
													className="w-full"
													onValueChange={
														handleValueChange
													}
												>
													<TabsList className="grid w-full grid-cols-3 bg-zinc-200">
														<TabsTrigger value="hadir">
															Hadir
														</TabsTrigger>
														<TabsTrigger value="izin">
															Izin
														</TabsTrigger>
														<TabsTrigger value="sakit">
															Sakit
														</TabsTrigger>
													</TabsList>
												</Tabs>
											</div>

											{attStatus === 'hadir' && (
												<>
													{isSuporeted ? (
														<div className="flex flex-col relative mt-5">
															{capturedImage ? (
																<div className="w-full relative">
																	<NextImage
																		src={
																			capturedImage
																		}
																		alt="Captured"
																		className="w-full h-fit object-contain rounded-md"
																		width={
																			400
																		}
																		height={
																			400
																		}
																	/>
																	<div className="absolute bottom-0 p-3 bg-transparent w-full">
																		<Button
																			type="button"
																			className="flex items-center gap-2 w-full text-zinc-300 border border-zinc-300 bg-zinc-700/[0.3] backdrop-blur hover:bg-zinc-700/[0.4] focus:bg-zinc-700/[0.4] active:bg-zinc-700/[0.4] rounded-sm"
																			onClick={(
																				e
																			) => {
																				e.preventDefault();
																				setCapturedImage(
																					null
																				);
																				setStatusRecognition(
																					false
																				);
																				if (
																					attStatus ===
																					'hadir'
																				)
																					startWebcam();
																			}}
																		>
																			<Trash />
																			Hapus
																		</Button>
																	</div>
																</div>
															) : (
																<div className="w-full relative bg-zinc-200 rounded-md">
																	<video
																		ref={
																			videoRef
																		}
																		autoPlay
																		playsInline
																		width="100%"
																		className="rounded-md h-fit"
																	/>

																	<div className="absolute bottom-0 p-3 bg-transparent w-full flex gap-2">
																		<Button
																			disabled={
																				!statusRecognition
																			}
																			type="button"
																			className="flex flex-grow items-center gap-2 text-zinc-300 border border-zinc-300 bg-zinc-700/[0.3] backdrop-blur hover:bg-zinc-700/[0.4] focus:bg-zinc-700/[0.4] active:bg-zinc-700/[0.4] rounded-sm"
																			onClick={
																				statusRecognition
																					? captureImage
																					: () => {}
																			}
																		>
																			<Camera />{' '}
																			Ambil
																			Gambar
																		</Button>
																	</div>
																</div>
															)}

															<canvas
																ref={canvasRef}
																style={{
																	display:
																		'none',
																}}
															/>
														</div>
													) : (
														<div className="flex flex-col relative mt-5">
															{loadingCompress && (
																<Skeleton className="w-full h-[400px] rounded-md" />
															)}
															{capturedImage &&
																!loadingCompress && (
																	<div className="w-full relative">
																		<NextImage
																			src={
																				capturedImage
																			}
																			alt="Captured"
																			className="w-full h-fit object-contain rounded-md"
																			width={
																				400
																			}
																			height={
																				400
																			}
																		/>
																		<div className="absolute bottom-0 p-3 bg-transparent w-full">
																			<Button
																				type="button"
																				className="flex items-center gap-2 w-full text-zinc-300 border border-zinc-300 bg-zinc-700/[0.3] backdrop-blur hover:bg-zinc-700/[0.4] focus:bg-zinc-700/[0.4] active:bg-zinc-700/[0.4] rounded-sm"
																				onClick={(
																					e
																				) => {
																					e.preventDefault();
																					setCapturedImage(
																						null
																					);
																					setStatusRecognition(
																						false
																					);
																					if (
																						attStatus ===
																						'hadir'
																					)
																						startWebcam();
																				}}
																			>
																				<Trash />
																				Hapus
																			</Button>
																		</div>
																	</div>
																)}
															{!loadingCompress &&
																!capturedImage && (
																	<>
																		<label
																			htmlFor="attendance_upload"
																			className={`w-full flex flex-col justify-center items-center bg-zinc-200/[0.5] px-6 pt-10 pb-20 rounded-md ${
																				!fileInput &&
																				'cursor-pointer'
																			} hover:bg-zinc-200`}
																		>
																			<div className="bg-zinc-300 text-zinc-400 p-2 rounded-full">
																				{!fileInput ? (
																					<ImageIcon
																						width={
																							40
																						}
																						height={
																							40
																						}
																					/>
																				) : (
																					<ImageOff
																						width={
																							40
																						}
																						height={
																							40
																						}
																					/>
																				)}
																			</div>
																			<p
																				className={`mt-3 text-sm font-semibold text-center ${
																					fileInput
																						? 'text-zinc-500'
																						: 'text-zinc-700'
																				}`}
																			>
																				Unggah
																				Bukti
																				Dokumentasi
																			</p>
																			<p
																				className={`${
																					fileInput
																						? 'text-zinc-400'
																						: 'text-zinc-500'
																				} mt-1 text-xs font-medium text-center`}
																			>
																				Jelajahi
																				File
																				Untuk
																				Mengupload
																				(.jpg,
																				.jpeg,
																				.png)
																			</p>
																		</label>
																		<div className="absolute bottom-0 p-3 bg-transparent w-full">
																			<Button
																				type="button"
																				className="w-full text-[#0095b2] border border-[#0095b2] bg-transparent focus:bg-transparent hover:bg-transparent rounded-sm"
																				onClick={(
																					e
																				) => {
																					e.preventDefault();
																					startWebcam();
																				}}
																			>
																				Izinkan
																				Kamera
																			</Button>
																		</div>
																		<input
																			onChange={
																				handleFileChange
																			}
																			type="file"
																			accept=".jpg, .jpeg, .png"
																			className="hidden file-box"
																			name="attendance_upload"
																			id="attendance_upload"
																			disabled={
																				fileInput
																			}
																		/>
																	</>
																)}
														</div>
													)}
												</>
											)}

											{(attStatus === 'izin' ||
												attStatus === 'sakit') && (
												<>
													<div className="flex flex-col relative mt-5">
														<textarea
															onChange={
																HandleKeteranganChange
															}
															name="keterangan"
															id="keterangan"
															className="resize-none peer placeholder:text-transparent px-4 py-3 text-zinc-800 bg-zinc-100 flex w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-24"
															placeholder="keterangan"
														></textarea>
														<label
															htmlFor="keterangan"
															className="text-xs text-zinc-600 bg-zinc-100 ml-3 px-2 absolute -translate-y-3 peer-placeholder-shown:translate-y-3 font-normal peer-focus:-translate-y-3 w-auto py-1 peer-focus:text-zinc-800 -mt-1"
														>
															Keterangan{' '}
															{attStatus
																.split('')[0]
																.toUpperCase() +
																attStatus.slice(
																	1
																)}
														</label>
													</div>
													{keteranganMessage && (
														<p className="text-red-500 font-medium text-xs mt-3 px-3">
															{keteranganMessage}
														</p>
													)}
												</>
											)}
										</div>
									</div>
									<div className="flex mt-4 gap-2">
										<Button
											disabled={
												isSuporeted
													? load_2
													: !statusRecognition &&
													  attStatus === 'hadir'
											}
											type="submit"
											className={`w-full flex justify-center items-center gap-2 text-zinc-100 ${
												attStatus === 'sakit' ||
												attStatus === 'izin'
													? 'bg-amber-500 hover:bg-amber-500/[0.8]'
													: 'bg-[#0095b2] hover:bg-[#0095b2]/[0.8]'
											}`}
										>
											{!load_2 ? (
												<>
													{attStatus === 'hadir' && (
														<Hand />
													)}
													{attStatus === 'sakit' && (
														<Frown />
													)}
													{attStatus === 'izin' && (
														<Handshake />
													)}
													Submit
												</>
											) : (
												<>
													<Loading /> Proses...
												</>
											)}
										</Button>
										<Button
											type="button"
											onClick={closeModal}
											className="w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
										>
											Batal
										</Button>
									</div>
								</form>
							</>
						) : (
							<div className="w-full h-full flex flex-col justify-center items-center px-2 pt-8 pb-3">
								<Frown
									width={50}
									height={50}
									className="text-[#0095b2]"
								/>
								<h1 className="text-base font-medium text-zinc-500 mt-3 text-center flex items-center gap-2">
									Izin lokasi ditolak, Anda tidak bisa absen
								</h1>
								<p className="text-sm text-zinc-400 mt-1 text-center">
									Silahkan berikan izin akses lokasi di
									pengaturan situs.
								</p>
								<div className="flex mt-4 gap-2 w-full">
									<Button
										type="button"
										onClick={closeModal}
										className="mt-3 w-full flex justify-center items-center gap-2 text-zinc-100 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
									>
										<MapPin />
										Izinkan Lokasi
									</Button>
									<Button
										type="button"
										onClick={closeModal}
										className="mt-3 w-full flex justify-center items-center gap-2 hover:bg-zinc-100 text-zinc-800 bg-zinc-200 hover:text-zinc-600"
									>
										Tutup
									</Button>
								</div>
							</div>
						)}
					</HiddenToVisible>
				</FormModalAnimate>
			</div>
		</div>
	);
}
