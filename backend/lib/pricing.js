const HOSPITAL_PRICES = {
	None: 0,
	Basic: 90,
	Bronze: 120,
	Silver: 160,
	Gold: 220,
};
const EXTRAS_PRICES = { None: 0, Basic: 25, Standard: 45, Premium: 70 };
const FAMILY_FEE = 30;

const LHC_STATEMENT =
	"Lifetime Health Cover loading applies only to hospital cover. It does not apply to extras cover.";

function calcApplicantLoading(age, coverHistory, hospitalCover) {
	if (
		hospitalCover === "None" ||
		coverHistory === "Yes" ||
		coverHistory === "Not sure"
	) {
		return 0;
	}
	return age > 30 ? (age - 30) * 0.02 : 0;
}

function priceApplicant(label, age, coverHistory, hospitalCover, extrasPrice) {
	const loading = calcApplicantLoading(age, coverHistory, hospitalCover);
	const hospitalPrice = HOSPITAL_PRICES[hospitalCover] * (1 + loading);
	const warning =
		coverHistory === "Not sure"
			? `${label}: Cover history is unknown — LHC loading has not been applied. This quote may be inaccurate.`
			: null;
	return {
		label,
		age,
		coverHistory,
		loadingPercent: Math.round(loading * 10000) / 100,
		hospitalPrice: Math.round(hospitalPrice * 100) / 100,
		warning,
	};
}

// Pure calculation assumes input has already been validated.
// see routes/quotes.js
function calculateQuote({
	coverType,
	applicant1Age,
	applicant1CoverHistory,
	applicant2Age,
	applicant2CoverHistory,
	hospitalCover,
	extrasCover,
	paymentFrequency,
	annualDiscount,
}) {
	const extrasPrice = EXTRAS_PRICES[extrasCover];
	const applicants = [
		priceApplicant(
			"Applicant 1",
			applicant1Age,
			applicant1CoverHistory,
			hospitalCover,
			extrasPrice,
		),
	];
	if (coverType !== "Single") {
		applicants.push(
			priceApplicant(
				"Applicant 2",
				applicant2Age,
				applicant2CoverHistory,
				hospitalCover,
				extrasPrice,
			),
		);
	}

	const hospitalTotal = round2(
		applicants.reduce((sum, a) => sum + a.hospitalPrice, 0),
	);
	const extrasTotal = round2(extrasPrice * applicants.length);
	const familyFee = coverType === "Family" ? FAMILY_FEE : 0;

	const monthlyPremium = round2(hospitalTotal + extrasTotal + familyFee);
	const yearlyBeforeDiscount = round2(monthlyPremium * 12);
	const yearlyAfterDiscount =
		paymentFrequency === "Yearly"
			? round2(yearlyBeforeDiscount * (1 - annualDiscount / 100))
			: null;

	return {
		applicants,
		hospitalTotal,
		extrasTotal,
		familyFee,
		monthlyPremium,
		yearlyBeforeDiscount,
		yearlyAfterDiscount,
		warnings: applicants.map((a) => a.warning).filter(Boolean),
		lhcStatement: LHC_STATEMENT,
	};
}

function round2(n) {
	return Math.round(n * 100) / 100;
}

module.exports = {
	calculateQuote,
	HOSPITAL_PRICES,
	EXTRAS_PRICES,
	FAMILY_FEE,
	LHC_STATEMENT,
};
