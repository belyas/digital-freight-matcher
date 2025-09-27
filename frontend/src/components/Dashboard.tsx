
import { useEffect, useMemo } from 'react';
import { useOrders } from '../hooks/useOrders';
import { useRoutes } from '../hooks/useRoutes';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Grid2 from '@mui/material/Grid';

const Dashboard = () => {
	const { orders, fetchOrders } = useOrders();
	const { routes, fetchRoutes } = useRoutes();

	useEffect(() => {
		fetchOrders();
		fetchRoutes();
	}, [fetchOrders, fetchRoutes]);

	const stats = useMemo(() => ({
		totalOrders: orders.length,
		matchedOrders: orders.filter(o => o.status === 'matched').length,
		pendingOrders: orders.filter(o => o.status === 'pooled').length,
		totalRoutes: routes.length,
		activeRoutes: routes.length,
	}), [orders, routes]);

		return (
			<Box sx={{ mt: 2 }}>
				<Grid2 container spacing={3}>
					<Grid2 size={3}>
						<Paper sx={{ p: 3, bgcolor: 'primary.main', color: 'white' }}>
							<Typography variant="h6">Total Orders</Typography>
							<Typography variant="h4">{stats.totalOrders}</Typography>
						</Paper>
					</Grid2>
					<Grid2 size={3}>
						<Paper sx={{ p: 3, bgcolor: 'success.main', color: 'white' }}>
							<Typography variant="h6">Matched Orders</Typography>
							<Typography variant="h4">{stats.matchedOrders}</Typography>
						</Paper>
					</Grid2>
					<Grid2 size={3}>
						<Paper sx={{ p: 3, bgcolor: 'warning.main', color: 'white' }}>
							<Typography variant="h6">Pooled Orders</Typography>
							<Typography variant="h4">{stats.pendingOrders}</Typography>
						</Paper>
					</Grid2>
					<Grid2 size={3}>
						<Paper sx={{ p: 3, bgcolor: 'info.main', color: 'white' }}>
							<Typography variant="h6">Active Routes</Typography>
							<Typography variant="h4">{stats.activeRoutes}</Typography>
						</Paper>
					</Grid2>
				</Grid2>
			</Box>
		);
};

export default Dashboard;
