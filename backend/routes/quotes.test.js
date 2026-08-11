process.env.DB_PATH = ":memory:";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../app.js");

let server;
let baseUrl;

before(() => {
  server = http.createServer(app).listen(0);
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
});

function api(path, options) {
  return fetch(`${baseUrl}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
}

const validSingle = {
  customerName: "Ada Lovelace",
  coverType: "Single",
  applicant1Age: 30,
  applicant1CoverHistory: "Yes",
  hospitalCover: "Basic",
  extrasCover: "None",
  paymentFrequency: "Monthly",
};

test("POST /api/quotes rejects missing customer name", async () => {
  const res = await api("/api/quotes", {
    method: "POST",
    body: JSON.stringify({ ...validSingle, customerName: "" }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.errors[0], /Customer name/);
});

test("POST /api/quotes rejects Couple cover missing applicant 2", async () => {
  const res = await api("/api/quotes", {
    method: "POST",
    body: JSON.stringify({ ...validSingle, coverType: "Couple" }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.ok(body.errors.some((e) => e.includes("Applicant 2 age")));
  assert.ok(body.errors.some((e) => e.includes("Applicant 2 hospital cover history")));
});

test("full CRUD lifecycle + worked example matches PRD.md section 7", async () => {
  // Create
  const createRes = await api("/api/quotes", { method: "POST", body: JSON.stringify(validSingle) });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.quote.monthlyPremium, 90);
  const id = created.id;

  // List includes it
  const listRes = await api("/api/quotes");
  const list = await listRes.json();
  assert.ok(list.some((q) => q.id === id));

  // Detail
  const detailRes = await api(`/api/quotes/${id}`);
  assert.equal(detailRes.status, 200);

  // Update to the PRD worked example (Family, Silver, Standard, 5% yearly)
  const workedExample = {
    customerName: "Worked Example",
    coverType: "Family",
    applicant1Age: 40,
    applicant1CoverHistory: "No",
    applicant2Age: 35,
    applicant2CoverHistory: "Yes",
    hospitalCover: "Silver",
    extrasCover: "Standard",
    paymentFrequency: "Yearly",
    annualDiscount: 5,
  };
  const updateRes = await api(`/api/quotes/${id}`, { method: "PUT", body: JSON.stringify(workedExample) });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.quote.monthlyPremium, 472);
  assert.equal(updated.quote.yearlyBeforeDiscount, 5664);
  assert.equal(updated.quote.yearlyAfterDiscount, 5380.8);

  // Delete
  const deleteRes = await api(`/api/quotes/${id}`, { method: "DELETE" });
  assert.equal(deleteRes.status, 204);

  const afterDelete = await api(`/api/quotes/${id}`);
  assert.equal(afterDelete.status, 404);
});

test("GET /api/quotes/:id returns 404 for unknown id", async () => {
  const res = await api("/api/quotes/999999");
  assert.equal(res.status, 404);
});
