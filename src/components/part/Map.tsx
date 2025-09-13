import { MapContainer as MC, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
	iconRetinaUrl: '/logo/maps-shadow.png',
	iconUrl: '/logo/maps-shadow.png',
	shadowUrl: '/logo/maps-icon.png',
});

export default function Maps({
	long = 0,
	lat = 0,
}: {
	long: number;
	lat: number;
}) {
	return (
		<MC
			center={[lat, long]}
			zoom={18}
			className="w-full h-[100px] rounded-md"
			zoomControl={false}
			attributionControl={false}
		>
			<TileLayer
				url="https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
				maxZoom={20}
				subdomains={['mt1', 'mt2', 'mt3']}
			/>

			<Marker position={[lat, long]}></Marker>
		</MC>
	);
}
