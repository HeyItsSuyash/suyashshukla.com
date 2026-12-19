// ─────────────────────────────────────────────────────────────
//  Site settings. Edit these, commit, done.
// ─────────────────────────────────────────────────────────────
window.SITE_CONFIG = {
  // Domain fund: what next year's renewal costs, and what has come in so far.
  domainCost: 1199,           // ₹ per year for suyashshukla.com
  raised: 0,                  // ₹ received so far (update by hand)
  renewalDate: "2027-12-01",  // shown on the fund card

  // Payment handles. Leave a value empty ("") and its button hides itself.
  upiId: "",                  // e.g. "suyash@okaxis"
  upiName: "Suyash Shukla",
  buyMeACoffee: "",           // e.g. "https://buymeacoffee.com/heyitssuyash"
  githubSponsors: "",         // e.g. "https://github.com/sponsors/HeyItsSuyash"
  bookCall: "",               // e.g. "https://cal.com/heyitssuyash" (paid or free call)

  // "Adopt a color": price in ₹ to put your name on a swatch in the wall.
  adoptPrice: 99,

  email: "yolo@suyashshukla.com",

  // Life dashboard. birthDate is only used to count weeks; it is never shown.
  birthDate: "2005-01-01",    // SAMPLE: replace with the real date (YYYY-MM-DD)
  yearsLeft: 40,              // the weeks grid shows this many years from today
  goalsDone: 1,               // goals ticked off so far (overrides the count from data/goals.js)
  goalsTotal: 112,
};
