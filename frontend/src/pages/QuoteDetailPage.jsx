import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import QuoteExplanation from "../components/QuoteExplanation.jsx";

export default function QuoteDetailPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [record, setRecord] = useState(null);
	const [error, setError] = useState(null);

	useEffect(() => {
		setRecord(null);
		api
			.get(id)
			.then(setRecord)
			.catch((err) => setError(err.message));
	}, [id]);

	async function handleDelete() {
		if (!window.confirm("Delete this quote?")) return;
		await api.remove(id);
		navigate("/");
	}

	if (error) return <p className="form-errors">{error}</p>;
	if (!record) return <p>Loading...</p>;

	return (
		<div>
			<div className="page-header">
				<h1>{record.customerName}</h1>
				<div>
					<Link className="button" to={`/quotes/${id}/edit`}>
						Edit
					</Link>{" "}
					<button className="button-danger" onClick={handleDelete}>
              Delete
            </button>
				</div>
			</div>
			{record.notes && (
				<p className="notes">
					<strong>Notes:</strong> {record.notes}
				</p>
			)}
			<QuoteExplanation record={record} />
			<p>
				<Link to="/">← Back to quotes</Link>
			</p>
		</div>
	);
}
