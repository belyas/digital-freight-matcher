import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RouteDetailMap from './components/RouteDetailMap';
import OrderDetail from './components/OrderDetail';
import ClientsTable from './components/ClientsTable';
import OrdersTable from './components/OrdersTable';
import Dashboard from './components/Dashboard';
import OrderForm from './components/OrderForm';
import RoutesTable from './components/RoutesTable';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import Navigation from './components/Navigation';
import 'leaflet/dist/leaflet.css';

export default function App() {
		return (
			<BrowserRouter>
				<CssBaseline />
				<Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
					<Navigation />
					<Container maxWidth="lg" sx={{ py: 4 }}>
						<Routes>
							<Route path="/" element={<Dashboard />} />
							<Route path="/orders" element={<OrdersTable />} />
							<Route path="/orders/new" element={<OrderForm />} />
							<Route path="/orders/:id" element={<OrderDetail />} />
							<Route path="/routes" element={<RoutesTable />} />
							<Route path="/routes/:id" element={<RouteDetailMap />} />
							<Route path="/clients" element={<ClientsTable />} />
						</Routes>
					</Container>
				</Box>
			</BrowserRouter>
		);
}
