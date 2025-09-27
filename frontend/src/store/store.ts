import { create } from 'zustand';
import type { Order, RouteDetail, Client } from '../types';

interface AppState {
	orders: Order[];
	routes: RouteDetail[];
	clients: Client[];
	selectedRoute: RouteDetail | null;
	selectedOrder: Order | null;
	loading: boolean;
	error: string | null;
	setOrders: (orders: Order[]) => void;
	setRoutes: (routes: RouteDetail[]) => void;
	setClients: (clients: Client[]) => void;
	setSelectedRoute: (route: RouteDetail | null) => void;
	setSelectedOrder: (order: Order | null) => void;
	setLoading: (loading: boolean) => void;
	setError: (error: string | null) => void;
}

export const useStore = create<AppState>((set) => ({
	orders: [],
	routes: [],
	clients: [],
	selectedRoute: null,
	selectedOrder: null,
	loading: false,
	error: null,
	setOrders: (orders) => set({ orders }),
	setRoutes: (routes) => set({ routes }),
	setClients: (clients) => set({ clients }),
	setSelectedRoute: (route) => set({ selectedRoute: route }),
	setSelectedOrder: (order) => set({ selectedOrder: order }),
	setLoading: (loading) => set({ loading }),
	setError: (error) => set({ error }),
}));
