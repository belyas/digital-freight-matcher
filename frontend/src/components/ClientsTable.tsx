import { useEffect, useState, type FormEvent } from 'react';
import { useClients } from '../hooks/useClients';
import type { Client } from '../types';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid2 from '@mui/material/Grid';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';

const ClientsTable = () => {
	const { clients, fetchClients, createClient } = useClients();
	const [showForm, setShowForm] = useState(false);
	const [formData, setFormData] = useState({ name: '', email: '' });

	useEffect(() => {
		fetchClients();
	}, [fetchClients]);

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		try {
			await createClient(formData);
			setFormData({ name: '', email: '' });
			setShowForm(false);
		} catch (err) {
			console.error('Failed to create client:', err);
		}
	};

		return (
			<Paper elevation={3} sx={{ borderRadius: 3, p: 3, mb: 4 }}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
					<Typography variant="h5" fontWeight={700} color="primary.dark">Clients</Typography>
					<Button
						variant="contained"
						color="success"
						onClick={() => setShowForm(!showForm)}
						sx={{ fontWeight: 600, fontSize: 16, px: 2, py: 1 }}
					>
						+ New Client
					</Button>
				</div>
				{showForm && (
					<Card sx={{ mb: 4, borderRadius: 2, bgcolor: 'grey.50' }}>
						<CardContent>
							<form onSubmit={handleSubmit}>
								<Grid2 container spacing={2}>
									<Grid2 size={4}>
										<TextField
											label="Name"
											type="text"
											value={formData.name}
											onChange={(e) => setFormData({ ...formData, name: e.target.value })}
											fullWidth
											required
										/>
									</Grid2>
									<Grid2 size={4}>
										<TextField
											label="Email"
											type="email"
											value={formData.email}
											onChange={(e) => setFormData({ ...formData, email: e.target.value })}
											fullWidth
										/>
									</Grid2>
								</Grid2>
								<div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
									<Button type="submit" variant="contained" color="primary">Save Client</Button>
									<Button type="button" variant="outlined" color="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
								</div>
							</form>
						</CardContent>
					</Card>
				)}
				<Grid2 container spacing={3}>
					{clients.map((client: Client) => (
						<Grid2 size={4} key={client.id}>
							<Card sx={{ borderRadius: 3, boxShadow: 2, transition: '0.2s', '&:hover': { boxShadow: 6, borderColor: 'primary.light' } }}>
								<CardContent>
									<Typography variant="h6" fontWeight={700} color="text.primary" mb={1}>{client.name}</Typography>
									{client.email && <Typography variant="body2" color="text.secondary" mb={1}>📧 {client.email}</Typography>}
								</CardContent>
							</Card>
						</Grid2>
					))}
				</Grid2>
			</Paper>
		);
};

export default ClientsTable;
