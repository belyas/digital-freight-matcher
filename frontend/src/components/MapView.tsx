import { MapContainer, TileLayer, Polyline, CircleMarker, Popup } from 'react-leaflet';
import type { Order, RouteDetail } from '../types';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Fragment, type FC } from 'react';

// Fix for default markers in React-Leaflet
// @ts-ignore
delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
	iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
	iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
	shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapViewProps {
	orders?: Order[];
	routes?: RouteDetail[];
	selectedRoute?: RouteDetail | null;
}

const MapView: FC<MapViewProps> = ({ orders, routes, selectedRoute }) => {
		const center = selectedRoute && selectedRoute.points && selectedRoute.points.length > 0
			? { lat: selectedRoute.points[0].location.coordinates[1], lng: selectedRoute.points[0].location.coordinates[0], alt: 0 }
			: selectedRoute
				? { lat: selectedRoute.origin.coordinates[1], lng: selectedRoute.origin.coordinates[0], alt: 0 }
				: routes && routes.length > 0
					? { lat: routes[0].origin.coordinates[1], lng: routes[0].origin.coordinates[0], alt: 0 }
					: { lat: 40.7128, lng: -74.0060, alt: 0 };

		// Use backend-provided route.points for rendering
		const getRoutePoints = (route: RouteDetail) => {
				if (!route.points || route.points.length === 0) return [];
				const len = route.points.length;
				return route.points.map((pt, idx) => ({
					lat: pt.location.coordinates[1],
					lon: pt.location.coordinates[0],
					type: idx === 0 ? 'pickup' : idx === len - 1 ? 'dropoff' : 'order',
					state: idx === 0 ? 'origin' : idx === len - 1 ? 'destination' : 'order',
					orderId: undefined // Could be extended if backend provides orderId
				}));
		};

			return (
				<Paper elevation={3} sx={{ width: '100%', height: 500, position: 'relative', borderRadius: 2, overflow: 'hidden' }}>
					<Box sx={{ width: '100%', height: '100%' }}>
						<MapContainer center={center} zoom={6} style={{ width: '100%', height: '100%' }}>
							<TileLayer
								url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
								attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
							/>
							{orders?.map((order: Order) => (
								<Fragment key={order.id}>
									<CircleMarker
										center={{
											lat: order.pickup_lat,
											lng: order.pickup_lon
										}}
										radius={8}
										fillColor="#10b981"
										color="#065f46"
										weight={2}
										opacity={1}
										fillOpacity={0.8}
									>
										<Popup>
											<Box p={1}>
												<Typography variant="subtitle2" fontWeight={700}>Pickup</Typography>
												<Typography variant="body2">Order: {order.id}</Typography>
												<Typography variant="body2">
													Status: <span style={{ color: order.status === 'matched' ? '#16a34a' : '#eab308' }}>{order.status}</span>
												</Typography>
											</Box>
										</Popup>
									</CircleMarker>
									<CircleMarker
										center={{
											lat: order.dropoff_lat,
											lng: order.dropoff_lon
										}}
										radius={8}
										fillColor="#ef4444"
										color="#991b1b"
										weight={2}
										opacity={1}
										fillOpacity={0.8}
									>
										<Popup>
											<Box p={1}>
												<Typography variant="subtitle2" fontWeight={700}>Dropoff</Typography>
												<Typography variant="body2">Order: {order.id}</Typography>
											</Box>
										</Popup>
									</CircleMarker>
									<Polyline
										positions={[[order.pickup_lat, order.pickup_lon], [order.dropoff_lat, order.dropoff_lon]]}
										color="#3b82f6"
										weight={2}
										opacity={0.6}
										dashArray="5, 10"
									/>
								</Fragment>
							))}
              {selectedRoute && (
                <>
                  {/* Draw route polyline with special color */}
                  <Polyline
                    positions={getRoutePoints(selectedRoute).map(pt => ({ lat: pt.lat, lng: pt.lon }))}
                    color={`#59d524ff`}
                    weight={6}
                    opacity={0.9}
                  />
                  {/* Add markers for each route point from backend */}
                  {getRoutePoints(selectedRoute).map((pt, idx) => (
                    <CircleMarker
                      key={idx}
                      center={{ lat: pt.lat, lng: pt.lon }}
                      radius={10}
                      fillColor={pt.type === 'pickup' ? '#1976d2' : pt.type === 'dropoff' ? '#ca3f18ff' : '#fbbf24'}
                      color={pt.type === 'pickup' ? '#1976d2' : pt.type === 'dropoff' ? '#ca3f18ff' : '#fbbf24'}
                      weight={2}
                      opacity={1}
                      fillOpacity={['origin', 'destination'].includes(pt.state) ? 0.85 : 0.5}
                      pane='markerPane'
                    >
                      <Popup>
                        <Box p={1}>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {pt.type === 'pickup'
                              ? pt.state === 'origin' ? `Route Origin` : `Route Pickup`
                              : pt.type === 'dropoff'
                                ? pt.state === 'destination' ? `Route Destination` : `Route Dropoff`
                                : `Route Stop`
                            }
                          </Typography>
                        </Box>
                      </Popup>
                    </CircleMarker>
                  ))}
                </>
              )}
						</MapContainer>
					</Box>
				</Paper>
			);
};

export default MapView;
