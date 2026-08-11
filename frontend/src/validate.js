const COVER_TYPES = ["Single", "Couple", "Family"];
const HISTORY_VALUES = ["Yes", "No", "Not sure"];
const HOSPITAL_LEVELS = ["None", "Basic", "Bronze", "Silver", "Gold"];
const EXTRAS_LEVELS = ["None", "Basic", "Standard", "Premium"];
const PAYMENT_FREQUENCIES = ["Monthly", "Yearly"];

function isValidAge(age) {
	const n = Number(age);
	return Number.isInteger(n) && n >= 18 && n <= 100;
}

export function validateQuoteInput(form) {
	const errors = [];

	if (!form.customerName || !form.customerName.trim()) {
		errors.push("Customer name is required.");
	}
	if (!COVER_TYPES.includes(form.coverType)) {
		errors.push("Cover type must be Single, Couple, or Family.");
	}
	if (!isValidAge(form.applicant1Age)) {
		errors.push("Applicant 1 age is required and must be between 18 and 100.");
	}
	if (!HISTORY_VALUES.includes(form.applicant1CoverHistory)) {
		errors.push("Applicant 1 hospital cover history is required.");
	}
	if (!HOSPITAL_LEVELS.includes(form.hospitalCover)) {
		errors.push("Hospital cover level is required.");
	}
	if (!EXTRAS_LEVELS.includes(form.extrasCover)) {
		errors.push("Extras cover level is required.");
	}
	if (!PAYMENT_FREQUENCIES.includes(form.paymentFrequency)) {
		errors.push("Payment frequency must be Monthly or Yearly.");
	}

	if (form.coverType === "Couple" || form.coverType === "Family") {
		if (!isValidAge(form.applicant2Age)) {
			errors.push("Applicant 2 age is required and must be between 18 and 100.");
		}
		if (!HISTORY_VALUES.includes(form.applicant2CoverHistory)) {
			errors.push("Applicant 2 hospital cover history is required.");
		}
	}

	if (form.paymentFrequency === "Yearly") {
		const discount = Number(form.annualDiscount);
		if (Number.isNaN(discount) || discount < 0 || discount > 10) {
			errors.push("Annual discount must be between 0 and 10.");
		}
	}

	return errors;
}
