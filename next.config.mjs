/** @type {import('next').NextConfig} */
//import './src/services/console';
import encoding from 'encoding';
const nextConfig = {
	images: {
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'kel2.kebunbelimbingkita.my.id',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'kebunbelimbingkita.my.id',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'img.freepik.com',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'freepik.com',
				pathname: '/**',
			},
		],
	},

	turbopack: {},
};

export default nextConfig;
