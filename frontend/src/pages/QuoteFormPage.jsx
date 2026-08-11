import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import QuoteForm from "../components/QuoteForm.jsx";
import { api, ApiError } from "../api.js";

export default function QuoteFormPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [initialData, setInitialData] = useState(null);
	const [loading, setLoading] = useState(Boolean(id));
	const [loadError, setLoadError] = useState(null);
	const [serverErrors, setServerErrors] = useState([]);

	useEffect(() => {
		if (!id) return;
		api
			.get(id)
			.then(setInitialData)
			.catch((err) => setLoadError(err.message))
			.finally(() => setLoading(false));
	}, [id]);

	async function handleSubmit(data) {
		setServerErrors([]);
		try {
			const result = id ? await api.update(id, data) : await api.create(data);
			navigate(`/quotes/${result.id}`);
		} catch (err) {
			setServerErrors(err instanceof ApiError ? err.errors : [err.message]);
		}
	}

	if (loading) return <p>Loading...</p>;
	if (loadError) return <p className="form-errors">{loadError}</p>;

	return (
		<div>
			<h1>{id ? "Edit Quote" : "New Quote"}</h1>
			<QuoteForm
				initialData={initialData}
				onSubmit={handleSubmit}
				submitLabel={id ? "Save changes" : "Create quote"}
				serverErrors={serverErrors}
			/>
		</div>
	);
}
