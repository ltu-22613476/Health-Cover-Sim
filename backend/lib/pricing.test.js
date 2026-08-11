const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateQuote } = require("./pricing.js");

test("worked example from PRD.md section 7 (Family, Silver, Standard, 5% yearly discount)", () => {
	const result = calculateQuote({
		coverType: "Family",
		applicant1Age: 40,
		applicant1CoverHistory: "No",
		applicant2Age: 35,
		applicant2CoverHistory: "Yes",
		hospitalCover: "Silver",
		extrasCover: "Standard",
		paymentFrequency: "Yearly",
		annualDiscount: 5,
	});

	assert.equal(result.applicants[0].loadingPercent, 20);
	assert.equal(result.applicants[0].hospitalPrice, 192);
	assert.equal(result.applicants[1].loadingPercent, 0);
	assert.equal(result.applicants[1].hospitalPrice, 160);
	assert.equal(result.hospitalTotal, 352);
	assert.equal(result.extrasTotal, 90);
	assert.equal(result.familyFee, 30);
	assert.equal(result.monthlyPremium, 472);
	assert.equal(result.yearlyBeforeDiscount, 5664);
	assert.equal(result.yearlyAfterDiscount, 5380.8);
	assert.equal(result.warnings.length, 0);
});

test("age <= 30 with no prior cover applies no loading", () => {
	const result = calculateQuote({
		coverType: "Single",
		applicant1Age: 28,
		applicant1CoverHistory: "No",
		hospitalCover: "Gold",
		extrasCover: "None",
		paymentFrequency: "Monthly",
		annualDiscount: 0,
	});
	assert.equal(result.applicants[0].loadingPercent, 0);
	assert.equal(result.applicants[0].hospitalPrice, 220);
});

test("age exactly 30 is the boundary: still 0% loading, age 31 is not", () => {
	const at30 = calculateQuote({
		coverType: "Single",
		applicant1Age: 30,
		applicant1CoverHistory: "No",
		hospitalCover: "Basic",
		extrasCover: "None",
		paymentFrequency: "Monthly",
		annualDiscount: 0,
	});
	const at31 = calculateQuote({
		coverType: "Single",
		applicant1Age: 31,
		applicant1CoverHistory: "No",
		hospitalCover: "Basic",
		extrasCover: "None",
		paymentFrequency: "Monthly",
		annualDiscount: 0,
	});
	assert.equal(at30.applicants[0].loadingPercent, 0);
	assert.equal(at31.applicants[0].loadingPercent, 2);
});

test("hospital cover None means no loading regardless of history", () => {
	const result = calculateQuote({
		coverType: "Single",
		applicant1Age: 50,
		applicant1CoverHistory: "No",
		hospitalCover: "None",
		extrasCover: "Basic",
		paymentFrequency: "Monthly",
		annualDiscount: 0,
	});
	assert.equal(result.applicants[0].hospitalPrice, 0);
	assert.equal(result.monthlyPremium, 25);
});

test("'Not sure' history produces a warning and applies no loading", () => {
	const result = calculateQuote({
		coverType: "Single",
		applicant1Age: 45,
		applicant1CoverHistory: "Not sure",
		hospitalCover: "Basic",
		extrasCover: "None",
		paymentFrequency: "Monthly",
		annualDiscount: 0,
	});
	assert.equal(result.applicants[0].loadingPercent, 0);
	assert.match(result.warnings[0], /Cover history is unknown/);
});

test("Monthly payment never applies the annual discount", () => {
	const result = calculateQuote({
		coverType: "Single",
		applicant1Age: 30,
		applicant1CoverHistory: "Yes",
		hospitalCover: "Basic",
		extrasCover: "None",
		paymentFrequency: "Monthly",
		annualDiscount: 10,
	});
	assert.equal(result.yearlyAfterDiscount, null);
});
