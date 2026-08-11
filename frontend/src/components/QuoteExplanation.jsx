export default function QuoteExplanation({ record }) {
	const { quote } = record;
	const isYearly = record.paymentFrequency === "Yearly";

	return (
		<div className="explanation">
			<h2>Premium breakdown</h2>

			{quote.warnings.length > 0 && (
				<ul className="warnings">
					{quote.warnings.map((w) => (
						<li key={w}>{w}</li>
					))}
				</ul>
			)}

			<p className="lhc-statement">{quote.lhcStatement}</p>

			<table className="breakdown-table">
				<tbody>
					<tr>
						<td>Hospital premium</td>
						<td className="num">${quote.hospitalTotal.toFixed(2)}</td>
					</tr>
					<tr>
						<td>Extras premium</td>
						<td className="num">${quote.extrasTotal.toFixed(2)}</td>
					</tr>
					{record.coverType === "Family" && (
						<tr>
							<td>Family upgrade fee</td>
							<td className="num">${quote.familyFee.toFixed(2)}</td>
						</tr>
					)}
				</tbody>
			</table>

			<h3>Lifetime Health Cover loading</h3>
			<ul>
				{quote.applicants.map((a) => (
					<li key={a.label}>
						{a.label} (age {a.age}, history: {a.coverHistory}): {a.loadingPercent}%
						loading
					</li>
				))}
			</ul>

			<h3>Estimate</h3>
      <div className="estimate-grid">
			<p>
				<strong>Monthly premium:</strong> ${quote.monthlyPremium.toFixed(2)}
			</p>
			<p>
				<strong>Yearly premium (before discount):</strong> $
				{quote.yearlyBeforeDiscount.toFixed(2)}
			</p>
			{isYearly ? (
				<p>
					<strong>Yearly premium (after annual discount):</strong> $
					{quote.yearlyAfterDiscount.toFixed(2)}
				</p>
			) : (
				<p className="hint">
					Paying monthly — the annual-payment discount is not applied.
				</p>
			)}

			</div>
      <h3>How this was calculated</h3>
			<p>
				{record.coverType} cover for {quote.applicants.length} adult
				{quote.applicants.length > 1 ? "s" : ""}. Each adult's hospital premium is
				the {record.hospitalCover} tier price plus their individual LHC loading.
				Extras premium is the {record.extrasCover} tier price per adult, with no
				loading applied.
				{record.coverType === "Family" &&
					" A flat $30/month family upgrade fee is added for dependent children."}{" "}
				The monthly premium is the sum of these parts.{" "}
				{isYearly
					? "The yearly premium is the monthly premium × 12, with the annual-payment discount applied since this quote is paid yearly."
					: "The yearly premium shown is the monthly premium × 12 before any discount — monthly payers do not receive the annual-payment discount."}
			</p>
		</div>
	);
}
