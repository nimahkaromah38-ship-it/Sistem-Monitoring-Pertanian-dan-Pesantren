'use client';

import AttendancePage from '@/components/pages/Attendance/attendance';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import * as React from 'react';
import { Biodata } from '@/types';
import { useToast } from '@/hooks/use-toast';

function Page() {
	const router = useRouter();
	const { data: session } = useSession();
	const [biodata, setBiodata] = React.useState<Biodata | null | undefined>(
		null
	);
	const { toast } = useToast();
	const fetchBiodata = async () => {
		const res = await fetch(`/api/biodata/get_info`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				id: session?.user?._id,
			}),
		});

		if (res.ok) {
			const data = await res.json();
			setBiodata(data.data);
		} else {
			setBiodata(undefined);
		}
	};

	React.useEffect(() => {
		if (session?.user) {
			fetchBiodata();
		}
	}, [session]);

	React.useEffect(() => {
		if (biodata === undefined) {
			router.push(`/dashboard/${session?.user?.sub_role}/biodata`);
			toast({
				title: `Belum melengkapi biodata diri`,
				description:
					'Anda Belum melengkapi biodata diri, silahkan melengkapi biodata diri anda terlebih dahulu sebelum melakukan absensi.',
			});
		}

		if (biodata) {
			if (
				biodata.status_verifikasi === 'ditolak' ||
				biodata.status_verifikasi === 'pending'
			) {
				router.push(`/dashboard/${session?.user?.sub_role}/biodata`);
				toast({
					title: `Biodata Belum Disetujui`,
					description:
						'Biodata anda belum disetujui, silahkan menunggu sampai biodata anda disetujui.',
				});
			}
		}

		return () => {};
	}, [biodata]);

	return <AttendancePage />;
}

export default function AbsensiSantri() {
	return (
		<>
			<Page />
		</>
	);
}
