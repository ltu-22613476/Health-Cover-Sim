const API_BASE = "http://localhost:4000/api";

export class ApiError extends Error {
	constructor(errors) {
		super(errors.join(" "));
		this.errors = errors;
	}
}

async function request(path, options) {
	const res = await fetch(`${API_BASE}${path}`, {
		headers: { "Content-Type": "application/json" },
		...options,
	});
	const isJson = res.headers.get("content-type")?.includes("application/json");
	const body = isJson ? await res.json() : null;
	if (!res.ok) {
		throw new ApiError(
			body?.errors || ["Something went wrong. Please try again."],
		);
	}
	return body;
}

export const api = {
	list: () => request("/quotes"),
	get: (id) => request(`/quotes/${id}`),
	create: (data) =>
		request("/quotes", { method: "POST", body: JSON.stringify(data) }),
	update: (id, data) =>
		request(`/quotes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
	remove: (id) => request(`/quotes/${id}`, { method: "DELETE" }),
};
