// Mio Social: the one place every business fact lives.
//
// The site started as a demo and is going live (Chris, 2026-12-04). Facts come only from
// the business's own posts, its trailer banner and chalkboard, Up North Voice,
// or Kindling (Chris) directly; each one says where it came from. Anything that
// isn't confirmed is marked `placeholder: true` here only. Nothing on a page
// ever says it's a placeholder.

// LAUNCH: a stand-in until the site has its real domain. The sitemap, robots.txt
// and share links all read it from here.
export const siteUrl = "https://miosocial.example";

export const TIME_ZONE = "America/Detroit"; // Mio, Michigan (Eastern time)

export const shop = {
  name: "Mio Social",
  // Their trailer banner and Facebook "coming soon" banner: "smoothies & refreshers"
  tagline: "smoothies & refreshers",
  // Facebook page intro (facebook.com/profile.php?id=61584643486684)
  intro: "A smoothie cafe in Mio looking to bring our communities together.",
  // Facebook video caption, their own words
  together: "Delicious smoothies and refreshers bring great people together.",
  // Facebook post thanking a customer, their own words
  thanks: "It’s a pleasure serving you. Thank you for stopping by.",

  // Confirmed by Chris (2026-11-19), from their "We're moving" post.
  // 48647 is the USPS ZIP code for Mio, MI.
  address: "339 E Miller Rd",
  cityStateZip: "Mio, MI 48647",
  town: "Mio, Michigan",
  // MAP: should lead with "Mio Social" so the pin shows their name, but their
  // Google listing still has the old address (56 Richard St, checked
  // 2026-12-04), so a name search pins the wrong spot. Add the name once they
  // update the listing to 339 E Miller Rd.
  mapsHref: "https://www.google.com/maps/search/?api=1&query=339+E+Miller+Rd,+Mio,+MI+48647",
  mapsEmbed: "https://www.google.com/maps?q=339+E+Miller+Rd,+Mio,+MI+48647&output=embed",

  // Up North Voice, Sept 3, 2026: "a hot pink food trailer to be able to offer
  // delicious beverages at local events"
  trailer: "Our hot pink trailer brings smoothies and refreshers to local events.",

  // Their Facebook posts: a pop-up at Hinchman Acres AuSable River Canoe Rental
  // in Mio (July 25 post) and the trailer at Presque Isle Harbor (Oct 10 post).
  trailerStops: ["Hinchman Acres in Mio", "Presque Isle Harbor"],

  facebook: "https://www.facebook.com/profile.php?id=61584643486684",

  // Not real, and not shown anywhere.
  phone: { display: "(989) 555-0123", href: "tel:+19895550123", placeholder: true },
  // From Chris, 2026-12-04. CHECK: Gmail addresses can't contain a dash.
  email: { display: "mio-social.mi@gmail.com", href: "mailto:mio-social.mi@gmail.com" },
} as const;

// The Fourth of July float. Source: Up North Voice, "Liberty Bell, Eagle made for
// memorable parade," Sept 3, 2026 (upnorthvoice.com). Owner names left out on
// purpose (Chris, 2026-11-19).
export const parade = {
  intro: "Built by hand for the parade down Morenci Avenue, to mark our nation’s 250 years of freedom.",
  facts: [
    ["Started", "In April"],
    ["The eagle", "7 feet tall: chicken wire and paper mache, covered in feathers and thin foam"],
    ["The bell", "Pool noodles on a 2×6 frame, reading “Let Freedom Ring”"],
  ],
} as const;

// Winter hours, from Chris (2026-12-04). Closed Saturday and Sunday is his assumption.
// 0 = Sunday … 6 = Saturday, decimal hours in Mio's time, null = closed.
export type DayHours = { open: number; close: number } | null;
export type WeekHours = readonly DayHours[];

export const hours: WeekHours = [
  null, // Sun
  { open: 11, close: 18 }, // Mon
  { open: 11, close: 18 }, // Tue
  { open: 11, close: 18 }, // Wed
  { open: 11, close: 18 }, // Thu
  { open: 11, close: 18 }, // Fri
  null, // Sat
];

// The header and footer links (docs/site-conventions.md §4: up to 6 plain links).
export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About Us" },
  { href: "/visit", label: "Visit" },
] as const;
