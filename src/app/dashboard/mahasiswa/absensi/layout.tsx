import React from 'react';

export default function DashboarPengurusAbsensiLayout({
	children,
	modals,
}: {
	children: React.ReactNode;
	modals: React.ReactNode;
}) {
	return (
		<div className="relative w-full flex justify-between px-6 sm:px-8 h-full">
			{children}
			{modals}
		</div>
	);
}
