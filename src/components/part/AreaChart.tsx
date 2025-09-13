'use client';

import { Download, TrendingUp } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { useSession } from 'next-auth/react';

import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '@/components/ui/chart';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
	AggregatedData,
	AttendanceChartData,
	aggregateData,
	filterData,
	filters,
} from '@/lib/utils';

import * as React from 'react';
import { Attendance } from '@/types';
import { set } from 'mongoose';
import Loading from '../loading';

const chartConfig = {
	expense: {
		label: 'Expense',
		color: 'hsl(var(--chart-2))',
	},
	income: {
		label: 'Income',
		color: 'hsl(var(--chart-1))',
	},
} satisfies ChartConfig;
const formatDate = (dateString: string) => {
	const options: Intl.DateTimeFormatOptions = {
		month: 'short',
		day: 'numeric',
	};
	return new Date(dateString).toLocaleDateString('en-US', options);
};

export default function AreaChartStacked({
	data,
	startDay = new Date().toISOString(),
	usersCount = 0,
	dataSantri = [],
}: {
	data: AttendanceChartData[] | any;
	startDay?: string;
	usersCount?: number;
	dataSantri?: any;
}) {
	const [selectedFilter, setSelectedFilter] = useState<
		'1 Minggu' | '1 Bulan' | 'Semua'
	>('1 Minggu');
	const { data: session } = useSession();
	const [chartData, setChartData] = useState<AggregatedData>([]);
	const filteredData = React.useRef<AttendanceChartData[] | null>(null);
	const [load, setLoad] = useState<boolean>(false);

	React.useEffect(() => {
		filteredData.current = filterData(
			data,
			selectedFilter,
			startDay,
			usersCount,
			dataSantri
		);
		console.table(data);
	}, [selectedFilter, data]);

	React.useEffect(() => {
		if (filteredData.current) {
			setChartData(aggregateData(filteredData.current));
		}
	}, [filteredData.current, data, selectedFilter]);

	function arrayBufferToBase64(buffer: ArrayBuffer) {
		let binary = '';
		let bytes = new Uint8Array(buffer);
		let len = bytes.byteLength;
		for (let i = 0; i < len; i++) {
			binary += String.fromCharCode(bytes[i]);
		}
		return btoa(binary);
	}

	const handleDownload = (base64: string) => {
		//setLoading('download');

		const byteCharacters = atob(base64);
		const byteNumbers = new Array(byteCharacters.length)
			.fill(0)
			.map((_, i) => byteCharacters.charCodeAt(i));
		const byteArray = new Uint8Array(byteNumbers);
		const blob = new Blob([byteArray], {
			type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
		});

		const url = URL.createObjectURL(blob);

		const fileName = `Data-Absensi.xlsx`;

		const link = document.createElement('a');
		setTimeout(() => {
			//setLoading(null);
			link.href = url;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();

			document.body.removeChild(link);
			URL.revokeObjectURL(url);
		}, 2000);
	};

	const HandleDownload = async (e: React.MouseEvent<HTMLButtonElement>) => {
		if (data.length > 0) {
			setLoad(true);
			e.preventDefault();
			fetch('/api/attendance/download', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					role: session?.user?.sub_role,
					data: data.map((doc: Attendance) => {
						return {
							santri: doc.santri,
							status_absen: doc.status_absen,
							waktu_absen: new Date(
								doc.waktu_absen
							).toLocaleString(),
							jadwal: doc.jadwal,
						};
					}),
				}),
				cache: 'no-store',
			})
				.then((res) => res.arrayBuffer())
				.then((buffer) => {
					handleDownload(arrayBufferToBase64(buffer));
					setLoad(false);
				});
		} else return;
	};

	return (
		<Card className="bg-zinc-50 p-2 rounded-none shadow-none border-0">
			<div className="flex gap-3  flex-wrap ">
				{filters.map((filter) => (
					<Button
						key={filter}
						onClick={() => setSelectedFilter(filter)}
						className={`bg-zinc-50 text-[#0095b2] border-[#0095b2] hover:bg-[#0095b2] hover:text-zinc-50 ${
							!(selectedFilter === filter) ||
							'bg-[#0095b2] text-zinc-50'
						}`}
					>
						{filter}
					</Button>
				))}
			</div>
			<CardHeader>
				<CardTitle>Statistik Absensi</CardTitle>
				<CardDescription>
					Statistik Absensi dalam periode {selectedFilter}
				</CardDescription>
			</CardHeader>
			<CardContent className="w-full flex justify-center items-center">
				<ChartContainer
					config={chartConfig}
					className="max-h-[50vh] w-full"
				>
					<AreaChart
						accessibilityLayer
						data={chartData}
						margin={{
							left: 12,
							right: 12,
						}}
					>
						<CartesianGrid vertical={false} />
						<XAxis
							dataKey="date"
							tickLine={false}
							axisLine={false}
							tickMargin={8}
							tickFormatter={(date) => formatDate(date)}
						/>
						<YAxis axisLine={false} tickMargin={8} />
						<ChartTooltip
							cursor={false}
							content={<ChartTooltipContent indicator="dot" />}
						/>
						<Area
							type="linear"
							dataKey="absen"
							fill="red"
							stroke="red"
							fillOpacity={0.1}
							stackId="a"
						/>
						<Area
							type="linear"
							dataKey="hadir"
							fill="#0095b2"
							fillOpacity={0.1}
							stroke="#0095b2"
							stackId="b"
						/>
						<Area
							type="linear"
							dataKey="izin"
							fill="gold"
							fillOpacity={0.1}
							stroke="gold"
							stackId="c"
						/>
					</AreaChart>
				</ChartContainer>
			</CardContent>
			<CardFooter>
				<div className="flex w-full items-start gap-2 text-sm">
					<div className="grid gap-2">
						<div className="flex items-center gap-2 font-medium leading-none">
							<Button
								onClick={HandleDownload}
								disabled={data.length === 0 || load}
								className="w-full flex justify-center items-center gap-2 bg-[#0095b2] hover:bg-[#0095b2]/[0.8]"
							>
								{load ? <Loading /> : <Download />}
								Download data Absensi
							</Button>
						</div>
					</div>
				</div>
			</CardFooter>
		</Card>
	);
}
