import { useCallback } from 'react';
import { useStore } from '../store/store';
import { apiService } from '../services/apiService';

export const useRoutes = () => {
	const { routes, selectedRoute, setRoutes, setSelectedRoute, setLoading, setError } = useStore();

	const fetchRoutes = useCallback(async (page = 1, date?: string) => {
		setLoading(true);
		try {
			const data = await apiService.getRoutes(page, 10, date);
			setRoutes(data.routes || []);
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setLoading(false);
		}
	}, [setRoutes, setLoading, setError]);

	const fetchRouteById = useCallback(async (id: string) => {
		setLoading(true);
		try {
			const route = await apiService.getRouteById(id);
			setSelectedRoute(route);
			return route;
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setLoading(false);
		}
	}, [setSelectedRoute, setLoading, setError]);

	return { routes, selectedRoute, fetchRoutes, fetchRouteById };
};
