import { useEffect } from 'react';
import { useOrders } from '../hooks/useOrders';
import { useNavigate } from 'react-router-dom';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import type { Order } from '../types';

const OrdersTable = () => {
	const { orders, fetchOrders } = useOrders();
	const navigate = useNavigate();

	useEffect(() => {
		fetchOrders();
	}, [fetchOrders]);

		return (
			<Paper elevation={3} sx={{ borderRadius: 3, p: 3, mb: 4 }}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
					<h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Orders</h2>
					<Chip
						label="+ New Order"
						color="success"
						onClick={() => navigate('/orders/new')}
						sx={{ cursor: 'pointer', fontWeight: 600, fontSize: 16, px: 2, py: 1 }}
					/>
				</div>
				<TableContainer component={Paper} sx={{ borderRadius: 2 }}>
					<Table>
						<TableHead>
							<TableRow>
								<TableCell>ID</TableCell>
								<TableCell>Status</TableCell>
								<TableCell>Volume (CBM)</TableCell>
								<TableCell>Weight (lbs)</TableCell>
								<TableCell>Price</TableCell>
								<TableCell>Actions</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{orders.map((order: Order) => (
								<TableRow key={order.id} hover>
									<TableCell>{order.id.slice(0, 8)}...</TableCell>
									<TableCell>
										<Chip
											label={order.status}
											color={order.status === 'matched' ? 'success' : 'warning'}
											size="small"
											sx={{ fontWeight: 600 }}
										/>
									</TableCell>
									<TableCell>{order.cargo?.summary.total_volume_cbm}</TableCell>
									<TableCell>{order.cargo?.summary.total_weight_lbs}</TableCell>
									<TableCell>{order.price ? `$${order.price.toFixed(2)}` : '-'}</TableCell>
									<TableCell>
										<Chip
											label="View"
											color="primary"
											onClick={() => navigate(`/orders/${order.id}`)}
											sx={{ cursor: 'pointer', fontWeight: 600 }}
										/>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableContainer>
			</Paper>
		);
};

export default OrdersTable;
