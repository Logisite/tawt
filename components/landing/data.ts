// Verbatim NP15 day-ahead curve from run 95d51750, bought through Telegraph.
export const CURVE = [
  43.43032, 42.35228, 42.45239, 42.29, 42.43925, 42.94918, 45.01083, 46.85113,
  44.57466, 43.93552, 40.92992, 41.16964, 39.85, 41.31835, 41.78385, 44.82466,
  47.58155, 49.50894, 47.47441, 47.05732, 46.24359, 46.20179, 46.27413, 45.5029,
];

export const HASH_BE = 43.73;

export const QUESTIONS = [
  {
    n: "01",
    name: "Route and cargo",
    question: "Where is it, and when does it land?",
    result: "The port queue did not come back inside the run. The field stays unquoted.",
    status: "No quote",
    ok: false,
  },
  {
    n: "02",
    name: "Weather and physical risk",
    question: "What can stop it?",
    result: "Rotterdam came back moderate, with 42 km/h peak gusts. The spread takes a risk adjustment.",
    status: "Receipt",
    ok: true,
  },
  {
    n: "03",
    name: "Counterparty and compliance",
    question: "Who is on the other side?",
    result: "Meridian Metals BV came back not active. Clearance fails, so the trade cannot escalate.",
    status: "Receipt",
    ok: true,
  },
  {
    n: "04",
    name: "Price and spread",
    question: "What is the spread worth?",
    result: "The observed shelf price did not return inside the run. The spread is not invented.",
    status: "No quote",
    ok: false,
  },
  {
    n: "05",
    name: "Power and compute",
    question: "What does the compute cost?",
    result: "CAISO NP15 printed 49.51 dollars per MWh at 17:00. Two hours priced, the rest left open.",
    status: "Receipt",
    ok: true,
  },
];

export const CHAPTERS = [
  { id: "top", label: "Cargo" },
  { id: "product", label: "Questions" },
  { id: "proof", label: "Evidence" },
  { id: "desk", label: "Desk" },
];

export const STATS = [
  { count: 14, decimals: 0, prefix: "", suffix: "", label: "paid calls in the last run" },
  { count: 5, decimals: 0, prefix: "", suffix: "", label: "modules connected" },
  { count: 0.07, decimals: 2, prefix: "$", suffix: "", label: "spent of a $0.50 budget" },
  { count: 7, decimals: 0, prefix: "", suffix: "", label: "signal hashes recorded" },
];
