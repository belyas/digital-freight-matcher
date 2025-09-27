import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { Link, useLocation } from 'react-router-dom';

const navLinks = [
	{ label: 'Dashboard', path: '/' },
	{ label: 'Orders', path: '/orders' },
	{ label: 'New Order', path: '/orders/new' },
	{ label: 'Routes', path: '/routes' },
	{ label: 'Clients', path: '/clients' },
];

export default function Navigation() {
	const location = useLocation();
	return (
		<AppBar position="static" color="primary" elevation={2}>
			<Toolbar>
				<Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
					Digital Freight Matcher
				</Typography>
				<Box sx={{ display: 'flex', gap: 2 }}>
					{navLinks.map(link => (
						<Button
							key={link.path}
							component={Link}
							to={link.path}
							color={location.pathname === link.path ? 'secondary' : 'inherit'}
							variant={location.pathname === link.path ? 'contained' : 'text'}
							sx={{ borderRadius: 2, fontWeight: 500, textTransform: 'none', transition: 'background 0.2s' }}
						>
							{link.label}
						</Button>
					))}
				</Box>
			</Toolbar>
		</AppBar>
	);
}
