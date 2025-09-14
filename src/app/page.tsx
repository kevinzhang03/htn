"use client";

import { useEffect } from "react";
import { create } from "zustand";
import axios from "axios";
import { useRouter } from "next/navigation";
import { TEvent } from "@/types/sampleEvents";

const useEventStore = create<{
	events: TEvent[];
	fetchEvents: () => Promise<void>;
}>((set) => ({
	events: [],
	fetchEvents: async () => {
		try {
			const response = await axios.get<TEvent[]>("https://api.hackthenorth.com/v3/events");
			set({ events: response.data.sort((a, b) => a.start_time - b.start_time) });
		} catch (error) {
			console.error("Error fetching events:", error);
		}
	},
}));

const useAuthStore = create<{
	isAuthenticated: boolean;
	login: (username: string, password: string) => boolean;
	logout: () => void;
}>((set) => ({
	isAuthenticated: false,
	login: (username, password) => {
		if (username === "hacker" && password === "htn2025") {
			set({ isAuthenticated: true });
			return true;
		}
		return false;
	},
	logout: () => set({ isAuthenticated: false }),
}));

export default function Home() {
	const { events, fetchEvents } = useEventStore();
	const { isAuthenticated, login, logout } = useAuthStore();
	const router = useRouter();

	useEffect(() => {
		fetchEvents();
	}, []);

	return (
		<div className="min-h-screen bg-gray-100 p-8">
			<header className="flex justify-between mb-6">
				<h1 className="text-3xl font-bold">Hackathon Events</h1>
				{isAuthenticated ? (
					<button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded">
						Logout
					</button>
				) : (
					<button onClick={() => router.push("/login")} className="bg-blue-500 text-white px-4 py-2 rounded">
						Login
					</button>
				)}
			</header>

			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
				{events.map(
					(event: TEvent) =>
						(event.permission === "public" || isAuthenticated) && (
							<div key={event.id} className="bg-white p-4 rounded shadow">
								<h2 className="text-xl font-semibold">{event.name}</h2>
								<p className="text-sm text-gray-500">{new Date(event.start_time).toLocaleString()}</p>
								<p className="mt-2">{event.description}</p>
								<button
									onClick={() => router.push(`/event/${event.id}`)}
									className="mt-4 bg-gray-800 text-white px-3 py-1 rounded"
								>
									View Details
								</button>
							</div>
						)
				)}
			</div>
		</div>
	);
}
