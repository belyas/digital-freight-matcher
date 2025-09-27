import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRoutes } from '../hooks/useRoutes';
import MapView from './MapView';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Grid2 from '@mui/material/Grid';

const RouteDetailMap = () => {
	const { id } = useParams();
	const { selectedRoute, fetchRouteById } = useRoutes();
	const [mapKey, setMapKey] = useState(0);

	useEffect(() => {
		if (id) {
			fetchRouteById(id).then(() => setMapKey(prev => prev + 1));
		}
	}, [id, fetchRouteById]);

		if (!selectedRoute) return <Box textAlign="center" py={8}>Loading...</Box>;

		return (
			<Box sx={{ mt: 2 }}>
				<Paper elevation={3} sx={{ p: 4, mb: 4 }}>
					<Typography variant="h5" fontWeight={700} mb={3}>{selectedRoute.name}</Typography>
									<Grid2 container spacing={4}>
										<Grid2 size={8}>
                      <Typography variant="subtitle1" fontWeight={600} mb={1}>Truck Information</Typography>
                      <Box sx={{ color: 'grey.700', fontSize: 14 }}>
                        <div>License Plate: {selectedRoute.truck.license_plate}</div>
                        <div>Type: {selectedRoute.truck.type || 'Standard'}</div>
                        <div>Driver: {selectedRoute.truck.driver_name || 'Not assigned'}</div>
                        <div>Driver Hours: {selectedRoute.driver_hours_used}/{selectedRoute.truck.driver_hours_limit}</div>
                      </Box>
						      </Grid2>
						      <Grid2 size={8}>
                    <Typography variant="subtitle1" fontWeight={600} mb={1}>Capacity</Typography>
                    <Box mb={2}>
                      <Box display="flex" justifyContent="space-between" fontSize={14} mb={1}>
                        <span>Volume</span>
                        <span>{selectedRoute.used_volume_cbm}/{selectedRoute.truck.capacity_volume_cbm} CBM</span>
								      </Box>
								      <LinearProgress variant="determinate" value={(selectedRoute.used_volume_cbm / selectedRoute.truck.capacity_volume_cbm) * 100} sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.200', mb: 2 }} color="primary" />
								    <Box display="flex" justifyContent="space-between" fontSize={14} mb={1}>
									<span>Weight</span>
									<span>{selectedRoute.used_weight_lbs}/{selectedRoute.truck.capacity_weight_lbs} lbs</span>
								</Box>
								<LinearProgress variant="determinate" value={(selectedRoute.used_weight_lbs / selectedRoute.truck.capacity_weight_lbs) * 100} sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.200' }} color="success" />
							</Box>
						</Grid2>
					</Grid2>
					{selectedRoute.orders && selectedRoute.orders.length > 0 && (
						<Box mt={4}>
							<Typography variant="subtitle1" fontWeight={600} mb={2}>Orders on this Route</Typography>
							<Paper elevation={1} sx={{ bgcolor: 'grey.50', p: 2 }}>
								<Stack spacing={2}>
									{selectedRoute.orders.map((order: any, idx: number) => (
										<Box key={order.id} display="flex" justifyContent="space-between" alignItems="center" p={1} bgcolor="white" borderRadius={2} border={1} borderColor="grey.200">
											<Typography variant="body2" fontWeight={500}>#{idx + 1}</Typography>
											<Typography variant="body2" color="text.secondary">Order {order.id.slice(0, 8)}</Typography>
											<Typography variant="body2" color="text.secondary">
												{order.cargo?.summary?.total_volume_cbm} CBM / {order.cargo?.summary?.total_weight_lbs} lbs
											</Typography>
											{order.price && <Typography variant="body2" fontWeight={600} color="success.main">${order.price.toFixed(2)}</Typography>}
										</Box>
									))}
								</Stack>
							</Paper>
						</Box>
					)}
				</Paper>
				<Paper elevation={3} sx={{ p: 4, height: 600, mb: 4 }}>
					<Typography variant="h6" fontWeight={600} mb={2}>Route Map</Typography>
					<Box sx={{ height: '100%' }}>
						<MapView key={mapKey} selectedRoute={selectedRoute} />
					</Box>
				</Paper>
			</Box>
		);
};

export default RouteDetailMap;
