import React, { useEffect, useState } from 'react';
import { useRoutes } from '../hooks/useRoutes';
import { useNavigate } from 'react-router-dom';
import type { RouteDetail } from '../types';
import Grid2 from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Chip from '@mui/material/Chip';

const RoutesTable = () => {
	const { routes, fetchRoutes } = useRoutes();
	const navigate = useNavigate();
	const [selectedDate, setSelectedDate] = useState('');

	useEffect(() => {
		fetchRoutes(1, selectedDate);
	}, [fetchRoutes, selectedDate]);

		return (
			<Card elevation={3} sx={{ borderRadius: 3, p: 3, mb: 4 }}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
					<Typography variant="h5" fontWeight={700} color="primary.dark">Routes</Typography>
							<TextField
								type="date"
								value={selectedDate}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedDate(e.target.value)}
								label="Filter by Date"
								size="small"
								sx={{ minWidth: 180 }}
							/>
				</div>
				<Grid2 container spacing={3}>
					{routes.map((route: RouteDetail) => (
						<Grid2 size={6} key={route.id}>
							<Card
								sx={{ borderRadius: 3, boxShadow: 2, cursor: 'pointer', transition: '0.2s', '&:hover': { boxShadow: 6, borderColor: 'primary.light' } }}
								onClick={() => navigate(`/routes/${route.id}`)}
							>
								<CardContent>
									<Typography variant="h6" fontWeight={700} color="text.primary" mb={1}>{route.name}</Typography>
									<Typography variant="body2" color="text.secondary" mb={1}>
										Truck: <b>{route.truck?.license_plate}</b> | Driver: <b>{route.truck?.driver_name || 'N/A'}</b>
									</Typography>
									<Typography variant="body2" color="text.secondary" mb={1}>
										Scheduled: {new Date(route.scheduled_date).toLocaleDateString()}
									</Typography>
									<Grid2 container spacing={2} sx={{ mt: 1 }}>
										<Grid2 size={6}>
											<Typography variant="body2" color="text.secondary">Volume</Typography>
											<LinearProgress
												variant="determinate"
												value={(route.used_volume_cbm / route.truck?.capacity_volume_cbm) * 100}
												sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.200', mb: 1 }}
												color="primary"
											/>
											<Typography variant="caption" color="text.secondary">
												{route.used_volume_cbm}/{route.truck?.capacity_volume_cbm} CBM
											</Typography>
										</Grid2>
										<Grid2 size={6}>
											<Typography variant="body2" color="text.secondary">Weight</Typography>
											<LinearProgress
												variant="determinate"
												value={(route.used_weight_lbs / route.truck?.capacity_weight_lbs) * 100}
												sx={{ height: 8, borderRadius: 4, bgcolor: 'grey.200', mb: 1 }}
												color="success"
											/>
											<Typography variant="caption" color="text.secondary">
												{route.used_weight_lbs}/{route.truck?.capacity_weight_lbs} lbs
											</Typography>
										</Grid2>
									</Grid2>
									<Chip
										label={route.truck?.active ? 'Active' : 'Inactive'}
										color={route.truck?.active ? 'success' : 'default'}
										size="small"
										sx={{ mt: 2, fontWeight: 600 }}
									/>
								</CardContent>
							</Card>
						</Grid2>
					))}
				</Grid2>
			</Card>
		);
};

export default RoutesTable;
