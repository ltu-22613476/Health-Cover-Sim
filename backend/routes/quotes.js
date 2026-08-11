const express = require("express");
const db = require("../db.js");
const { calculateQuote } = require("../lib/pricing.js");
const { validateQuoteInput } = require("../lib/validation.js");

const router = express.Router();

function rowToRecord(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    coverType: row.cover_type,
    applicant1Age: row.applicant1_age,
    applicant1CoverHistory: row.applicant1_cover_history,
    applicant2Age: row.applicant2_age,
    applicant2CoverHistory: row.applicant2_cover_history,
    hospitalCover: row.hospital_cover,
    extrasCover: row.extras_cover,
    paymentFrequency: row.payment_frequency,
    annualDiscount: row.annual_discount,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

function recordWithQuote(row) {
  const record = rowToRecord(row);
  return { ...record, quote: calculateQuote(record) };
}

function normalizeInput(body) {
  const isCouple = body.coverType === "Couple" || body.coverType === "Family";
  return {
    customerName: String(body.customerName).trim(),
    coverType: body.coverType,
    applicant1Age: Number(body.applicant1Age),
    applicant1CoverHistory: body.applicant1CoverHistory,
    applicant2Age: isCouple ? Number(body.applicant2Age) : null,
    applicant2CoverHistory: isCouple ? body.applicant2CoverHistory : null,
    hospitalCover: body.hospitalCover,
    extrasCover: body.extrasCover,
    paymentFrequency: body.paymentFrequency,
    annualDiscount: body.paymentFrequency === "Yearly" ? Number(body.annualDiscount) : 0,
    notes: body.notes ? String(body.notes).trim() : null,
  };
}

const SELECT_ALL = "SELECT * FROM quotes ORDER BY created_at DESC";
const SELECT_ONE = "SELECT * FROM quotes WHERE id = ?";
const INSERT = `
  INSERT INTO quotes (
    customer_name, cover_type, applicant1_age, applicant1_cover_history,
    applicant2_age, applicant2_cover_history, hospital_cover, extras_cover,
    payment_frequency, annual_discount, notes
  ) VALUES (?,?,?,?,?,?,?,?,?,?,?)
`;
const UPDATE = `
  UPDATE quotes SET
    customer_name=?, cover_type=?, applicant1_age=?, applicant1_cover_history=?,
    applicant2_age=?, applicant2_cover_history=?, hospital_cover=?, extras_cover=?,
    payment_frequency=?, annual_discount=?, notes=?
  WHERE id=?
`;

function runInput(stmt, b, extra = []) {
  return stmt.run(
    b.customerName,
    b.coverType,
    b.applicant1Age,
    b.applicant1CoverHistory,
    b.applicant2Age,
    b.applicant2CoverHistory,
    b.hospitalCover,
    b.extrasCover,
    b.paymentFrequency,
    b.annualDiscount,
    b.notes,
    ...extra
  );
}

router.get("/", (req, res) => {
  const rows = db.prepare(SELECT_ALL).all();
  res.json(rows.map(recordWithQuote));
});

router.get("/:id", (req, res) => {
  const row = db.prepare(SELECT_ONE).get(req.params.id);
  if (!row) return res.status(404).json({ errors: ["Quote not found."] });
  res.json(recordWithQuote(row));
});

router.post("/", (req, res) => {
  const errors = validateQuoteInput(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const info = runInput(db.prepare(INSERT), normalizeInput(req.body));
  const row = db.prepare(SELECT_ONE).get(info.lastInsertRowid);
  res.status(201).json(recordWithQuote(row));
});

router.put("/:id", (req, res) => {
  const existing = db.prepare(SELECT_ONE).get(req.params.id);
  if (!existing) return res.status(404).json({ errors: ["Quote not found."] });

  const errors = validateQuoteInput(req.body);
  if (errors.length) return res.status(400).json({ errors });

  runInput(db.prepare(UPDATE), normalizeInput(req.body), [req.params.id]);
  const row = db.prepare(SELECT_ONE).get(req.params.id);
  res.json(recordWithQuote(row));
});

router.delete("/:id", (req, res) => {
  const info = db.prepare("DELETE FROM quotes WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ errors: ["Quote not found."] });
  res.status(204).end();
});

module.exports = router;
