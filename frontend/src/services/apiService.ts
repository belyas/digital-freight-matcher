import type { Client } from '../types';

const API_BASE = 'http://localhost:3000/api/v1';

export const apiService = {
	async createOrder(orderData: any) {
		const res = await fetch(`${API_BASE}/orders`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(orderData),
		});
		return res.json();
	},

	async getOrders(page = 1, limit = 10) {
		const res = await fetch(`${API_BASE}/orders?page=${page}&limit=${limit}`);
		return res.json();
	},

	async getOrderById(id: string) {
		const res = await fetch(`${API_BASE}/orders/${id}`);
		return res.json();
	},

	async getRoutes(page = 1, limit = 10, date?: string) {
		const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
		if (date) params.append('date', date);
		const res = await fetch(`${API_BASE}/routes?${params}`);
		return res.json();
	},

	async getRouteById(id: string, includeOrders = true) {
		const params = includeOrders ? '?include=orders' : '';
		const res = await fetch(`${API_BASE}/routes/${id}${params}`);
		return res.json();
	},

		async createClient(clientData: Omit<Client, 'id'>) {
			const res = await fetch(`${API_BASE}/admin/clients`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(clientData),
			});
			return res.json();
		},

		async getClients() {
			const res = await fetch(`${API_BASE}/admin/clients`);
			return res.json();
		}
};
