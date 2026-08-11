const app = require("./app.js");

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`HealthCoverSim backend listening on http://localhost:${PORT}`);
});
