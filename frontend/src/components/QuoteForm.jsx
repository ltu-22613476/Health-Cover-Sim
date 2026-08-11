import { useState } from "react";
import { validateQuoteInput } from "../validate.js";

const HISTORY_OPTIONS = ["Yes", "No", "Not sure"];
const HOSPITAL_OPTIONS = ["None", "Basic", "Bronze", "Silver", "Gold"];
const EXTRAS_OPTIONS = ["None", "Basic", "Standard", "Premium"];

function toFormState(data) {
	return {
		customerName: data?.customerName ?? "",
		coverType: data?.coverType ?? "Single",
		applicant1Age: data?.applicant1Age ?? "",
		applicant1CoverHistory: data?.applicant1CoverHistory ?? "",
		applicant2Age: data?.applicant2Age ?? "",
		applicant2CoverHistory: data?.applicant2CoverHistory ?? "",
		hospitalCover: data?.hospitalCover ?? "",
		extrasCover: data?.extrasCover ?? "",
		paymentFrequency: data?.paymentFrequency ?? "Monthly",
		annualDiscount: data?.annualDiscount ?? "",
		notes: data?.notes ?? "",
	};
}

function normalize(form) {
	const isCouple = form.coverType === "Couple" || form.coverType === "Family";
	const isYearly = form.paymentFrequency === "Yearly";
	return {
		customerName: form.customerName.trim(),
		coverType: form.coverType,
		applicant1Age: Number(form.applicant1Age),
		applicant1CoverHistory: form.applicant1CoverHistory,
		applicant2Age: isCouple ? Number(form.applicant2Age) : null,
		applicant2CoverHistory: isCouple ? form.applicant2CoverHistory : null,
		hospitalCover: form.hospitalCover,
		extrasCover: form.extrasCover,
		paymentFrequency: form.paymentFrequency,
		annualDiscount: isYearly ? Number(form.annualDiscount) : 0,
		notes: form.notes.trim() || null,
	};
}

export default function QuoteForm({
	initialData,
	onSubmit,
	submitLabel,
	serverErrors,
}) {
	const [form, setForm] = useState(() => toFormState(initialData));
	const [errors, setErrors] = useState([]);
	const isCouple = form.coverType === "Couple" || form.coverType === "Family";
	const isYearly = form.paymentFrequency === "Yearly";

	function update(field, value) {
		setForm((f) => ({ ...f, [field]: value }));
	}

	function handleSubmit(e) {
		e.preventDefault();
		const validationErrors = validateQuoteInput(form);
		setErrors(validationErrors);
		if (validationErrors.length > 0) return;
		onSubmit(normalize(form));
	}

	const allErrors = [...errors, ...(serverErrors || [])];

	return (
		<form className="quote-form" onSubmit={handleSubmit} noValidate>
			{allErrors.length > 0 && (
				<ul className="form-errors">
					{allErrors.map((err) => (
						<li key={err}>{err}</li>
					))}
				</ul>
			)}

			<label>
				Customer name
				<input
					type="text"
					value={form.customerName}
					onChange={(e) => update("customerName", e.target.value)}
				/>
			</label>

			<label>
				Cover type
				<select
					value={form.coverType}
					onChange={(e) => update("coverType", e.target.value)}
				>
					<option value="Single">Single</option>
					<option value="Couple">Couple</option>
					<option value="Family">Family</option>
				</select>
			</label>

			<fieldset>
				<legend>Applicant 1</legend>
				<label>
					Age
					<input
						type="number"
						min="18"
						max="100"
						value={form.applicant1Age}
						onChange={(e) => update("applicant1Age", e.target.value)}
					/>
				</label>
				<label>
					Hospital cover history
					<select
						value={form.applicant1CoverHistory}
						onChange={(e) => update("applicant1CoverHistory", e.target.value)}
					>
						<option value="">Select...</option>
						{HISTORY_OPTIONS.map((opt) => (
							<option key={opt} value={opt}>
								{opt}
							</option>
						))}
					</select>
				</label>
			</fieldset>

			{isCouple && (
				<fieldset>
					<legend>Applicant 2</legend>
					<label>
						Age
						<input
							type="number"
							min="18"
							max="100"
							value={form.applicant2Age}
							onChange={(e) => update("applicant2Age", e.target.value)}
						/>
					</label>
					<label>
						Hospital cover history
						<select
							value={form.applicant2CoverHistory}
							onChange={(e) => update("applicant2CoverHistory", e.target.value)}
						>
							<option value="">Select...</option>
							{HISTORY_OPTIONS.map((opt) => (
								<option key={opt} value={opt}>
									{opt}
								</option>
							))}
						</select>
					</label>
				</fieldset>
			)}
			{form.coverType === "Family" && (
				<p className="hint">
					Family cover includes a $30/month upgrade fee automatically. Children's
					ages are not required.
				</p>
			)}

			<label>
				Hospital cover level
				<select
					value={form.hospitalCover}
					onChange={(e) => update("hospitalCover", e.target.value)}
				>
					<option value="">Select...</option>
					{HOSPITAL_OPTIONS.map((opt) => (
						<option key={opt} value={opt}>
							{opt}
						</option>
					))}
				</select>
			</label>

			<label>
				Extras cover level
				<select
					value={form.extrasCover}
					onChange={(e) => update("extrasCover", e.target.value)}
				>
					<option value="">Select...</option>
					{EXTRAS_OPTIONS.map((opt) => (
						<option key={opt} value={opt}>
							{opt}
						</option>
					))}
				</select>
			</label>

			<label>
				Payment frequency
				<select
					value={form.paymentFrequency}
					onChange={(e) => update("paymentFrequency", e.target.value)}
				>
					<option value="Monthly">Monthly</option>
					<option value="Yearly">Yearly</option>
				</select>
			</label>

			{isYearly && (
				<label>
					Annual-payment discount % (0–10)
					<input
						type="number"
						min="0"
						max="10"
						step="0.1"
						value={form.annualDiscount}
						onChange={(e) => update("annualDiscount", e.target.value)}
					/>
				</label>
			)}

			<label>
				Notes (optional)
				<textarea
					value={form.notes}
					onChange={(e) => update("notes", e.target.value)}
				/>
			</label>

			<button type="submit">{submitLabel}</button>
		</form>
	);
}
