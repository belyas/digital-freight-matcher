
import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../hooks/useOrders';
import { useClients } from '../hooks/useClients';
import type { Client } from '../types';
import Grid2 from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';

const OrderForm = () => {
	const navigate = useNavigate();
	const { createOrder } = useOrders();
	const { clients, fetchClients } = useClients();
	const [formData, setFormData] = useState({
		client_id: '',
		pickup: { lat: '', lon: '' },
		dropoff: { lat: '', lon: '' },
		cargo: {
			volume_cbm: '',
			weight_lbs: '',
			packages: [{ type: 'box', volume_cbm: '', weight_lbs: '' }]
		}
	});

	useEffect(() => {
		fetchClients();
	}, [fetchClients]);

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		try {
			const orderData = {
				...formData,
				pickup: { lat: Number(formData.pickup.lat), lon: Number(formData.pickup.lon) },
				dropoff: { lat: Number(formData.dropoff.lat), lon: Number(formData.dropoff.lon) },
				cargo: {
					...formData.cargo,
					volume_cbm: Number(formData.cargo.volume_cbm),
					weight_lbs: Number(formData.cargo.weight_lbs),
					packages: formData.cargo.packages.map(p => ({
						...p,
						volume_cbm: Number(p.volume_cbm),
						weight_lbs: Number(p.weight_lbs)
					}))
				}
			};
			await createOrder(orderData);
			navigate('/orders');
		} catch (err) {
			console.error('Failed to create order:', err);
		}
	};

	const addPackage = () => {
		setFormData({
			...formData,
			cargo: {
				...formData.cargo,
				packages: [...formData.cargo.packages, { type: 'box', volume_cbm: '', weight_lbs: '' }]
			}
		});
	};

		return (
			<Paper elevation={3} sx={{ maxWidth: 600, mx: 'auto', borderRadius: 3, p: 4 }}>
				<h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Create New Order</h2>
				<form onSubmit={handleSubmit}>
					<FormControl fullWidth sx={{ mb: 3 }}>
						<InputLabel id="client-label">Client</InputLabel>
						<Select
							labelId="client-label"
							value={formData.client_id}
							label="Client"
							onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
							required
						>
							<MenuItem value="">Select a client</MenuItem>
							{clients.map((client: Client) => (
								<MenuItem key={client.id} value={client.id}>{client.name}</MenuItem>
							))}
						</Select>
					</FormControl>
					<Grid2 container spacing={2} sx={{ mb: 2 }}>
						<Grid2 size={6}>
							<TextField
								label="Pickup Latitude"
								type="number"
								value={formData.pickup.lat}
								onChange={(e) => setFormData({ ...formData, pickup: { ...formData.pickup, lat: e.target.value } })}
								fullWidth
								required
								variant="outlined"
								sx={{ mb: 2 }}
							/>
						</Grid2>
						<Grid2 size={6}>
							<TextField
								label="Pickup Longitude"
								type="number"
								value={formData.pickup.lon}
								onChange={(e) => setFormData({ ...formData, pickup: { ...formData.pickup, lon: e.target.value } })}
								fullWidth
								required
								variant="outlined"
								sx={{ mb: 2 }}
							/>
						</Grid2>
					</Grid2>
					<Grid2 container spacing={2} sx={{ mb: 2 }}>
						<Grid2 size={6}>
							<TextField
								label="Dropoff Latitude"
								type="number"
								value={formData.dropoff.lat}
								onChange={(e) => setFormData({ ...formData, dropoff: { ...formData.dropoff, lat: e.target.value } })}
								fullWidth
								required
								variant="outlined"
								sx={{ mb: 2 }}
							/>
						</Grid2>
						<Grid2 size={6}>
							<TextField
								label="Dropoff Longitude"
								type="number"
								value={formData.dropoff.lon}
								onChange={(e) => setFormData({ ...formData, dropoff: { ...formData.dropoff, lon: e.target.value } })}
								fullWidth
								required
								variant="outlined"
								sx={{ mb: 2 }}
							/>
						</Grid2>
					</Grid2>
					<Grid2 container spacing={2} sx={{ mb: 2 }}>
						<Grid2 size={6}>
							<TextField
								label="Total Volume (CBM)"
								type="number"
								value={formData.cargo.volume_cbm}
								onChange={(e) => setFormData({ ...formData, cargo: { ...formData.cargo, volume_cbm: e.target.value } })}
								fullWidth
								required
								variant="outlined"
							/>
						</Grid2>
						<Grid2 size={6}>
							<TextField
								label="Total Weight (lbs)"
								type="number"
								value={formData.cargo.weight_lbs}
								onChange={(e) => setFormData({ ...formData, cargo: { ...formData.cargo, weight_lbs: e.target.value } })}
								fullWidth
								required
								variant="outlined"
							/>
						</Grid2>
					</Grid2>
					<div style={{ marginBottom: 24 }}>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
							<span style={{ fontWeight: 600 }}>Packages</span>
							<Button variant="text" color="primary" size="small" onClick={addPackage}>+ Add Package</Button>
						</div>
              {formData.cargo.packages.map((pkg, idx) => (
                <Grid2 container spacing={2} key={idx} sx={{ mb: 1, alignItems: 'center' }}>
                  <Grid2 size={4}>
                    <FormControl fullWidth>
                      <InputLabel id={`pkg-type-label-${idx}`}>Type</InputLabel>
                      <Select
                        labelId={`pkg-type-label-${idx}`}
                        value={pkg.type}
                        label="Type"
                        onChange={(e) => {
                          const newPackages = [...formData.cargo.packages];
                          newPackages[idx].type = e.target.value;
                          setFormData({ ...formData, cargo: { ...formData.cargo, packages: newPackages } });
                        }}
                      >
                        <MenuItem value="box">Box</MenuItem>
                        {/* <MenuItem value="pallet">Pallet</MenuItem> */}
                      </Select>
                    </FormControl>
                  </Grid2>
                  <Grid2 size={3}>
                    <TextField
                      label="Volume (CBM)"
                      type="number"
                      value={pkg.volume_cbm}
                      onChange={(e) => {
                        const newPackages = [...formData.cargo.packages];
                        newPackages[idx].volume_cbm = e.target.value;
                        setFormData({ ...formData, cargo: { ...formData.cargo, packages: newPackages } });
                      }}
                      fullWidth
                      variant="outlined"
                    />
                  </Grid2>
                  <Grid2 size={3}>
                    <TextField
                      label="Weight (lbs)"
                      type="number"
                      value={pkg.weight_lbs}
                      onChange={(e) => {
                        const newPackages = [...formData.cargo.packages];
                        newPackages[idx].weight_lbs = e.target.value;
                        setFormData({ ...formData, cargo: { ...formData.cargo, packages: newPackages } });
                      }}
                      fullWidth
                      variant="outlined"
                    />
                  </Grid2>
                  <Grid2 size={2} sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      sx={{ minWidth: 0, px: 1, py: 0.5 }}
                      disabled={idx === 0}
                      onClick={() => {
                        if (idx === 0) return;
                        const newPackages = formData.cargo.packages.filter((_, i) => i !== idx);
                        setFormData({ ...formData, cargo: { ...formData.cargo, packages: newPackages } });
                      }}
                    >
                      Remove
                    </Button>
                  </Grid2>
                </Grid2>
              ))}
					</div>
					<Button
						type="submit"
						variant="contained"
						color="primary"
						fullWidth
						sx={{ py: 1.5, fontWeight: 600, fontSize: 18, borderRadius: 2, boxShadow: 2 }}
					>
						Create Order
					</Button>
				</form>
			</Paper>
		);
};

export default OrderForm;
