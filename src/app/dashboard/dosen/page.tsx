'use client';

import AreaChart from '@/components/part/AreaChart';
import React from 'react';
import { useSession } from 'next-auth/react';

export default function DashboardAdminPage() {
	const { data: session } = useSession();
	const [data, setData] = React.useState([]);
	const [startDay, setstartDay] = React.useState('');
	const [usersCount, setUsersCount] = React.useState(0);
	const [dataSantri, setDataSantri] = React.useState([]);
	const fetchData = React.useCallback(async () => {
		try {
			const response = await fetch('/api/attendance/get/sub_role', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					sub_role:
						session?.user?.sub_role === 'dosen'
							? 'mahasiswa'
							: 'siswa',
				}),
				cache: 'no-store',
			});
			if (!response.ok) {
				throw new Error('Network response was not ok');
			}
			const result = await response.json();
			if (result?.data?.data) {
				setstartDay(result.data.data[0]?.waktu_absen);
				setData(result.data.data);
				setUsersCount(result.data.totalSantri);
				setDataSantri(result.data.dataSantri);
			}
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	}, [setData, session?.user?.sub_role]);

	React.useEffect(() => {
		fetchData();
	}, [fetchData]);
	return (
		<section className="w-full">
			<AreaChart
				data={data}
				startDay={startDay}
				usersCount={usersCount}
				dataSantri={dataSantri}
			/>
		</section>
	);
}
