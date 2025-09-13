'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { FaRegUser } from 'react-icons/fa';
import { RiLogoutCircleRLine } from 'react-icons/ri';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import AppSidebar from '@/components/part/Sidebar';
import DashboardNavbar from '@/components/part/DashboardNavbar';
import { Toaster } from "@/components/ui/toaster"

export default function Layout({ children }: { children: React.ReactNode }) {
    
    return (
        <SidebarProvider>
            <AppSidebar />
            <main className="w-full">
                <DashboardNavbar />
                {children}
            </main>
            <Toaster />
        </SidebarProvider>
    );
}
