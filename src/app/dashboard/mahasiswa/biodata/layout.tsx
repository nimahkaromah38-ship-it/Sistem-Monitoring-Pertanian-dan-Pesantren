import React from 'react';

export default function DashboarPengurusAbsensiLayout({
	children,
}: // modal_submit,
// modal_info,
// modal_up,
// modal_tambah,
// modal_detail,

{
	children: React.ReactNode;
	// modal_submit: React.ReactNode;
	// modal_info: React.ReactNode;
	// modal_up: React.ReactNode;
	// modal_tambah: React.ReactNode;
	// modal_detail: React.ReactNode;
}) {
	return (
		<div className="relative w-full flex justify-between px-6 sm:px-8 h-full">
			{children}
			{/* {modal_submit}
            {modal_info} */}
			{/* {modal_up}
            {modal_tambah}
            {modal_detail}  */}
		</div>
	);
}
