import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiService } from '../services/apiService';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Grid2 from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      apiService.getOrderById(id).then(data => {
        setOrder(data);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) return <Box py={8} textAlign="center">Loading...</Box>;
  if (!order) return <Box py={8} textAlign="center">Order not found</Box>;

  return (
    <Paper elevation={3} sx={{ maxWidth: 700, mx: 'auto', mt: 4, p: 4, borderRadius: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={2}>Order Details</Typography>
      <Divider sx={{ mb: 2 }} />
      <Grid2 container spacing={2}>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Order ID</Typography>
          <Typography variant="body1" fontWeight={600}>{order.id}</Typography>
        </Grid2>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Status</Typography>
          <Chip label={order.status} color={order.status === 'matched' ? 'success' : 'warning'} sx={{ fontWeight: 600 }} />
        </Grid2>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Pickup</Typography>
          <Typography variant="body2">Lat: {order.pickup_lat}, Lon: {order.pickup_lon}</Typography>
        </Grid2>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Dropoff</Typography>
          <Typography variant="body2">Lat: {order.dropoff_lat}, Lon: {order.dropoff_lon}</Typography>
        </Grid2>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Total Volume (CBM)</Typography>
          <Typography variant="body2">{order.cargo?.summary?.total_volume_cbm}</Typography>
        </Grid2>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Total Weight (lbs)</Typography>
          <Typography variant="body2">{order.cargo?.summary?.total_weight_lbs}</Typography>
        </Grid2>
        <Grid2 size={12}>
          <Typography variant="subtitle2" color="text.secondary">Packages</Typography>
          {order.cargo?.packages?.length > 0 ? (
            <Box>
              {order.cargo.packages.map((pkg: any, idx: number) => (
                <Chip key={idx} label={`${pkg.type}: ${pkg.volume_cbm} CBM, ${pkg.weight_lbs} lbs`} sx={{ mr: 1, mb: 1 }} />
              ))}
            </Box>
          ) : <Typography variant="body2">No packages</Typography>}
        </Grid2>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Price</Typography>
          <Typography variant="body2">{order.price ? `$${order.price.toFixed(2)}` : '-'}</Typography>
        </Grid2>
        <Grid2 size={6}>
          <Typography variant="subtitle2" color="text.secondary">Created At</Typography>
          <Typography variant="body2">{order.created_at}</Typography>
        </Grid2>
      </Grid2>
    </Paper>
  );
};

export default OrderDetail;
