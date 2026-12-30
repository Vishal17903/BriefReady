const DELIVERABLES = {
  "Landing page": /landing page/i,
  Website: /web ?site|web page|\bsite\b/i,
  "Online store": /online (store|shop)|e-?commerce/i,
  "Mobile app": /\b(mobile|android|ios) app\b|\bapp\b/i,
  Logo: /\blogo\b/i,
  "Poster or flyer": /poster|flyer|brochure/i,
};
const FEATURES = {
  "Contact form": /contact (form|page)|enquiry form/i,
  Login: /log ?in|sign ?(in|up)|user accounts?/i,
  "Online payment": /payments?|\bpay\b|checkout|\bupi\b/i,
  "Photo gallery": /gallery|photos? section/i,
  Blog: /\bblog\b/i,
  Booking: /book(ing)?\b|appointments?|reservations?/i,
  Search: /\bsearch\b/i,
  "Menu or catalogue": /\bmenu\b|catalog(ue)?|product list/i,
  "Cart and ordering": /\bcart\b|order(ing)? online|online order/i,
  "Chat or WhatsApp button": /\bchat\b|whatsapp button/i,
  "Admin panel": /admin|dashboard/i,
  Map: /\bmap\b|directions/i,
};
const VAGUE = [
  "modern",
  "simple",
  "nice",
  "clean",
  "attractive",
  "professional",
  "premium",
  "good",
  "better",
  "cool",
  "user[- ]friendly",
  "responsive",
  "fast",
  "some",
  "few",
  "etc",
  "basic",
  "similar",
  "stylish",
];
const NEG = /\b(no|not|without|don'?t|do not|skip)\b/i,
  HEDGE =
    /\b(maybe|might|perhaps|possibly|if possible|not sure|optional|could|later)\b/i;
const DATE =
  /\b(by |before |on )?(\d{1,2}(st|nd|rd|th)? (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}|\d{1,2}\/\d{1,2}(\/\d{2,4})?|in \d+ (days?|weeks?|months?))\b/i;
const SOON =
  /\b(soon|asap|urgent(ly)?|quickly|next (week|month)|this (week|month)|(by )?(mon|tues|wednes|thurs|fri|satur|sun)day)\b/i;
const MONEY = /(₹|\brs\.?|\binr|\$)\s?[\d,]+k?|\bbudget (is |of )?[\d,]+k?/i;
const ASK = {
  deliverable: ["What should be built?", "A website", "A mobile app"],
  pages: [
    "How big is the website?",
    "A single page",
    "Several pages (please list them)",
  ],
  deadline: ["When is it needed?", "Within one week", "Within one month"],
  budget: [
    "What is the budget?",
    "A fixed amount (please state it)",
    "Quote after scope is agreed",
  ],
  content: [
    "Who provides text and images?",
    "You provide them",
    "We create them",
  ],
  hosting: [
    "Who handles domain and hosting?",
    "You already have them",
    "We set them up",
  ],
  revisions: ["How many rounds of changes?", "One round", "Two rounds"],
};

function analyse(text) {
  const items = [],
    seen = new Set();
  const add = (key, status, line, quote, q, kind) => {
    if (seen.has(key)) return;
    seen.add(key);
    items.push({ key, status, line, quote, q, kind });
  };
  const parts = text
    .replace(/\b(rs)\./gi, "$1")
    .split(/(?:[.!?]+(?=\s|$))|[\n;]|,(?!\d{2,3}\b)|\bbut\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const p of parts) {
    const neg = NEG.test(p) && !/not sure/i.test(p),
      hedge = HEDGE.test(p);
    for (const [group, kind] of [
      [DELIVERABLES, "deliverable"],
      [FEATURES, "feature"],
    ])
      for (const [name, re] of Object.entries(group)) {
        const m = p.match(re);
        if (!m) continue;
        if (name === "Website" && seen.has("Landing page")) continue;
        const negated =
          neg &&
          NEG.test(p.slice(0, m.index) + " " + p.slice(m.index + m[0].length));
        if (hedge)
          add(
            name,
            "Unclear",
            name + ": possibly wanted",
            p,
            [
              "Do you want this: " + name + "?",
              "Yes, include it",
              "No, leave it out",
            ],
            kind,
          );
        else if (negated)
          add(name, "Confirmed", "Not included: " + name, p, null, "excluded");
        else add(name, "Confirmed", name, p, null, kind);
      }
    for (const w of VAGUE) {
      const m = p.match(new RegExp("\\b" + w + "\\b", "i"));
      if (m)
        add(
          "v" + w,
          "Unclear",
          "“" + m[0] + "” needs a definition",
          p,
          [
            "What does “" + m[0] + "” mean to you?",
            "Share an example you like",
            "List what it must do or show",
          ],
          "detail",
        );
    }
    const d = p.match(DATE),
      s = p.match(SOON),
      money = p.match(MONEY),
      pg = p.match(/\b(\d+|one|single|two|three|four|five|six)[- ]?pages?\b/i);
    if (d)
      add(
        "deadline",
        hedge ? "Unclear" : "Confirmed",
        "Deadline: " + d[0],
        p,
        hedge ? ASK.deadline : null,
        "detail",
      );
    else if (s)
      add(
        "deadline",
        "Unclear",
        "Deadline: “" + s[0] + "” is not an exact date",
        p,
        [
          "What exact date do you mean by “" + s[0] + "”?",
          "Within one week",
          "Within one month",
        ],
        "detail",
      );
    if (money)
      add(
        "budget",
        hedge ? "Unclear" : "Confirmed",
        "Budget: " + money[0],
        p,
        hedge ? ASK.budget : null,
        "detail",
      );
    if (pg)
      add(
        "pages",
        hedge ? "Unclear" : "Confirmed",
        "Size: " + pg[0],
        p,
        hedge ? ASK.pages : null,
        "detail",
      );
    if (
      /\b(i|we)('ll| will| can)? (provide|send|share|give)|\b(content|text|images|photos) (is|are) ready/i.test(
        p,
      ) &&
      !neg
    )
      add(
        "content",
        "Confirmed",
        "Content: client provides material",
        p,
        null,
        "detail",
      );
    if (/hosting|domain/i.test(p))
      add(
        "hosting",
        "Unclear",
        "Domain and hosting mentioned",
        p,
        ASK.hosting,
        "detail",
      );
  }
  if (![...seen].some((k) => DELIVERABLES[k]))
    add(
      "deliverable",
      "Missing",
      "Deliverable not stated",
      "",
      ASK.deliverable,
      "detail",
    );
  for (const k of Object.keys(ASK)) {
    if (k === "deliverable" || (k === "pages" && !seen.has("Website")))
      continue;
    add(
      k,
      "Missing",
      k[0].toUpperCase() + k.slice(1) + " not stated",
      "",
      ASK[k],
      "detail",
    );
  }
  const order = ["deliverable", "pages", "deadline", "content", "budget"];
  const rank = (i) =>
    order.includes(i.key) ? order.indexOf(i.key) : i.kind === "feature" ? 5 : 6;
  return items.sort((a, b) => rank(a) - rank(b));
}
if (typeof module !== "undefined") module.exports = { analyse, VAGUE };
