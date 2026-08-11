const COVER_TYPES = ["Single", "Couple", "Family"];
const HISTORY_VALUES = ["Yes", "No", "Not sure"];
const HOSPITAL_LEVELS = ["None", "Basic", "Bronze", "Silver", "Gold"];
const EXTRAS_LEVELS = ["None", "Basic", "Standard", "Premium"];
const PAYMENT_FREQUENCIES = ["Monthly", "Yearly"];

function isValidAge(age) {
	const n = Number(age);
	return Number.isInteger(n) && n >= 18 && n <= 100;
}

function validateQuoteInput(input = {}) {
	const errors = [];
	const {
		customerName,
		coverType,
		applicant1Age,
		applicant1CoverHistory,
		applicant2Age,
		applicant2CoverHistory,
		hospitalCover,
		extrasCover,
		paymentFrequency,
		annualDiscount,
	} = input;

	if (!customerName || !String(customerName).trim()) {
		errors.push("Customer name is required.");
	}
	if (!COVER_TYPES.includes(coverType)) {
		errors.push("Cover type must be Single, Couple, or Family.");
	}
	if (!isValidAge(applicant1Age)) {
		errors.push("Applicant 1 age is required and must be between 18 and 100.");
	}
	if (!HISTORY_VALUES.includes(applicant1CoverHistory)) {
		errors.push("Applicant 1 hospital cover history is required.");
	}
	if (!HOSPITAL_LEVELS.includes(hospitalCover)) {
		errors.push("Hospital cover level is required.");
	}
	if (!EXTRAS_LEVELS.includes(extrasCover)) {
		errors.push("Extras cover level is required.");
	}
	if (!PAYMENT_FREQUENCIES.includes(paymentFrequency)) {
		errors.push("Payment frequency must be Monthly or Yearly.");
	}

	if (coverType === "Couple" || coverType === "Family") {
		if (!isValidAge(applicant2Age)) {
			errors.push("Applicant 2 age is required and must be between 18 and 100.");
		}
		if (!HISTORY_VALUES.includes(applicant2CoverHistory)) {
			errors.push("Applicant 2 hospital cover history is required.");
		}
	}

	if (paymentFrequency === "Yearly") {
		const discount = Number(annualDiscount);
		if (Number.isNaN(discount) || discount < 0 || discount > 10) {
			errors.push("Annual discount must be between 0 and 10.");
		}
	}

	return errors;
}

module.exports = { validateQuoteInput };
