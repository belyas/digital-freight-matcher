import { useCallback } from 'react';
import { useStore } from '../store/store';
import { apiService } from '../services/apiService';
import type { Client } from '../types';

export const useClients = () => {
	const { clients, setClients, setLoading, setError } = useStore();

	const fetchClients = useCallback(async () => {
		setLoading(true);
		try {
			const data = await apiService.getClients();
			setClients(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setLoading(false);
		}
	}, [setClients, setLoading, setError]);

	const createClient = useCallback(async (clientData: Omit<Client, 'id'>) => {
		setLoading(true);
		try {
			const newClient = await apiService.createClient(clientData);
			await fetchClients();
			return newClient;
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
			throw err;
		} finally {
			setLoading(false);
		}
	}, [fetchClients, setLoading, setError]);

	return { clients, fetchClients, createClient };
};
