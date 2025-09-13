'use client';

import Navbar from '@/components/part/Navbar';
import React from 'react';
import { usePathname } from 'next/navigation';
import { SessionProvider } from 'next-auth/react';

export default function Container({ children }: { children: React.ReactNode }) {
    const pathName = usePathname();
    const enableNavbar = ['/', '/galeri'];
    return (
        <SessionProvider>
            <main className="w-full min-h-screen bg-zinc-50 flex flex-col">
                {!enableNavbar.includes(pathName) || <Navbar />}
                {children}
            </main>
        </SessionProvider>
    );
}
