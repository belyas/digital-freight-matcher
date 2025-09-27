import { useCallback } from 'react';
import { useStore } from '../store/store';
import { apiService } from '../services/apiService';

export const useOrders = () => {
	const { orders, setOrders, setLoading, setError } = useStore();

	const fetchOrders = useCallback(async (page = 1) => {
		setLoading(true);
		try {
			const data = await apiService.getOrders(page);
			setOrders(data.orders || []);
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setLoading(false);
		}
	}, [setOrders, setLoading, setError]);

	const createOrder = useCallback(async (orderData: any) => {
		setLoading(true);
		try {
			const newOrder = await apiService.createOrder(orderData);
			await fetchOrders();
			return newOrder;
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
			throw err;
		} finally {
			setLoading(false);
		}
	}, [fetchOrders, setLoading, setError]);

	return { orders, fetchOrders, createOrder };
};
