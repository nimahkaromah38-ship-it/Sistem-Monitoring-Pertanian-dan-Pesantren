import React from 'react';

export default function DashboardPengurussantriLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="relative w-full flex justify-between px-6 sm:px-8 h-full">
			{children}
		</div>
	);
}
