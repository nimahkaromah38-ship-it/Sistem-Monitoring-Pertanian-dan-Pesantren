import { NextAuthOptions, User as NextAuthUser, Awaitable } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { compare } from '@/controller/index';
import type { Santri, Admin, PengelolaKebun, AccountManager } from '@/types';

declare module 'next-auth' {
	interface Session {
		user: Admin | Santri | PengelolaKebun | AccountManager;
	}
}

export const authOptions: NextAuthOptions = {
	session: {
		strategy: 'jwt',
	},
	secret: process.env.SECRET_TOKEN,
	providers: [
		CredentialsProvider({
			type: 'credentials',
			name: 'credentials',
			credentials: {
				nomor_induk: {
					label: 'nomor_induk',
					type: 'number',
				},
				password: {
					label: 'password',
					type: 'password',
				},
				role: {
					label: 'role',
					type: 'text',
				},
				sub_role: {
					label: 'sub_role',
					type: 'text',
				},
			},
			async authorize(credentials) {
				console.log('credentials received');
				const { nomor_induk, password, role, sub_role } =
					credentials as {
						nomor_induk: string;
						password: string;
						role:
							| 'santri'
							| 'admin'
							| 'pengelola_kebun'
							| 'accounts_manager';
						sub_role:
							| 'mahasiswa'
							| 'siswa'
							| 'pengurus'
							| 'dosen'
							| 'guru'
							| 'pengelola_kebun'
							| 'accounts_manager';
					};
				const user: Santri | Admin | PengelolaKebun | false =
					await compare(
						Number(nomor_induk),
						password,
						role,
						sub_role
					);

				if (user) {
					return user as NextAuthUser;
				} else {
					return null;
				}
			},
		}),
	],
	callbacks: {
		async jwt({ token, account, profile, user, trigger, session }: any) {
			if (account?.provider === 'credentials') {
				token = {
					...token,
					...user,
				};
			}
			return token;
		},

		async session({ session, token }: any) {
			session.user = {
				...session.user,
				...token._doc,
			};
			return session;
		},
	},
	pages: {
		signIn: '/login',
	},
};
