const { analyse } = require("./logic.js");
const assert = require("assert");
const f = (t, k) => analyse(t).find((i) => i.key === k);
const cases = [
  [
    "vague date is unclear",
    () => assert.equal(f("Need a website soon", "deadline").status, "Unclear"),
  ],
  [
    "exact date is confirmed",
    () =>
      assert.equal(
        f("Website needed by 15 January", "deadline").status,
        "Confirmed",
      ),
  ],
  [
    "negation excludes a feature",
    () =>
      assert.equal(
        f("A website. No login.", "Login").line,
        "Not included: Login",
      ),
  ],
  [
    "maybe stays unclear",
    () => assert.equal(f("Maybe a blog", "Blog").status, "Unclear"),
  ],
  [
    "short request lists missing points",
    () =>
      assert.ok(
        analyse("Help me").filter((i) => i.status === "Missing").length >= 5,
      ),
  ],
  [
    "budget is read",
    () =>
      assert.equal(
        f("Budget is Rs. 15,000 for a site", "budget").status,
        "Confirmed",
      ),
  ],
];
for (const [n, t] of cases) {
  t();
  console.log("PASS", n);
}
assert.equal(
  f("Budget is Rs. 15,000 for a site", "budget").line,
  "Budget: Rs 15,000",
);
console.log("PASS comma amount stays whole");
