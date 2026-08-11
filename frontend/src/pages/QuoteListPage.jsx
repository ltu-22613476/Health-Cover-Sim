import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function QuoteListPage() {
	const [quotes, setQuotes] = useState(null);
	const [error, setError] = useState(null);

	useEffect(() => {
		api
			.list()
			.then(setQuotes)
			.catch((err) => setError(err.message));
	}, []);

	async function handleDelete(id) {
		if (!window.confirm("Delete this quote?")) return;
		await api.remove(id);
		setQuotes((qs) => qs.filter((q) => q.id !== id));
	}

	if (error) return <p className="form-errors">{error}</p>;
	if (!quotes) return <p>Loading...</p>;

	return (
		<div>
			<div className="page-header">
				<h1>Quotes</h1>
				<Link className="button" to="/quotes/new">
					+ New Quote
				</Link>
			</div>
			{quotes.length === 0 ? (
				<p>No quotes yet. Create one to get started.</p>
			) : (
				<div className="table-wrap">
      <table className="quote-table">
					<thead>
						<tr>
							<th>Customer</th>
							<th>Cover</th>
							<th>Hospital</th>
							<th>Extras</th>
							<th>Monthly</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{quotes.map((q) => (
							<tr key={q.id}>
								<td>
									<Link to={`/quotes/${q.id}`}>{q.customerName}</Link>
								</td>
								<td>{q.coverType}</td>
								<td>{q.hospitalCover}</td>
								<td>{q.extrasCover}</td>
								<td className="num">${q.quote.monthlyPremium.toFixed(2)}</td>
								<td>
									<Link to={`/quotes/${q.id}/edit`}>Edit</Link>{" "}
									<button className="button-danger" onClick={() => handleDelete(q.id)}>
                    Delete
                  </button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
      </div>
			)}
		</div>
	);
}
