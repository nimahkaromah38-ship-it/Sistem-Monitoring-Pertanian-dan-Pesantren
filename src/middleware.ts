import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import withAuth from './middlewares/withAuth';
import './services/console';

export function mainMiddleware(request: NextRequest) {
	const res = NextResponse.next();
	return res;
}

export default withAuth(mainMiddleware, [
	'/login',
	'/dashboard',
	'/dashboard/dosen',
	'/dashboard/dosen/notifikasi',
	'/dashboard/dosen/notifikasi/(.)detail',
	'/dashboard/dosen/pengumuman',
	'/dashboard/dosen/santri',
	'/dashboard/dosen/santri/(.)detail',
	'/dashboard/dosen/santri/(.)tambah',
	'/dashboard/dosen/setelan',

	'/dashboard/guru',
	'/dashboard/guru/notifikasi',
	'/dashboard/guru/notifikasi/(.)detail',
	'/dashboard/guru/pengumuman',
	'/dashboard/guru/santri',
	'/dashboard/guru/santri/(.)detail',
	'/dashboard/guru/santri/(.)tambah',
	'/dashboard/guru/setelan',

	'/dashboard/mahasiswa',
	'/dashboard/mahasiswa/absensi',
	'/dashboard/mahasiswa/absensi/(.)info',
	'/dashboard/mahasiswa/absensi/(.)submit',
	'/dashboard/mahasiswa/biodata',
	'/dashboard/mahasiswa/jadwal',
	'/dashboard/mahasiswa/laporan',
	'/dashboard/mahasiswa/laporan/(.)detail',
	'/dashboard/mahasiswa/notifikasi',
	'/dashboard/mahasiswa/notifikasi/(.)detail',
	'/dashboard/mahasiswa/setelan',

	'/dashboard/pengurus',
	'/dashboard/pengurus/biodata',
	'/dashboard/pengurus/jadwal',
	'/dashboard/pengurus/jadwal/(.)absensi',
	'/dashboard/pengurus/jadwal/(.)detail',
	'/dashboard/pengurus/jadwal/(.)tambah',
	'/dashboard/pengurus/laporan',
	'/dashboard/pengurus/laporan/(.)detail_pengajuan',
	'/dashboard/pengurus/laporan/(.)detail_penjualan',
	'/dashboard/pengurus/laporan/(.)form_pengajuan',
	'/dashboard/pengurus/laporan/(.)form_penjualan',
	'/dashboard/pengurus/notifikasi',
	'/dashboard/pengurus/notifikasi/(.)detail',
	'/dashboard/pengurus/santri',
	'/dashboard/pengurus/santri/(.)detail',
	'/dashboard/pengurus/santri/(.)tambah',
	'/dashboard/pengurus/santri/(.)upload',
	'/dashboard/pengurus/setelan',

	'/dashboard/siswa',
	'/dashboard/siswa/absensi',
	'/dashboard/siswa/absensi/(.)info',
	'/dashboard/siswa/absensi/(.)submit',
	'/dashboard/siswa/biodata',
	'/dashboard/siswa/jadwal',
	'/dashboard/siswa/laporan',
	'/dashboard/siswa/laporan/(.)detail',
	'/dashboard/siswa/notifikasi',
	'/dashboard/siswa/notifikasi/(.)detail',
	'/dashboard/siswa/setelan',
]);
