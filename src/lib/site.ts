export const site = {
  name: "Vyce Lab",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3040",
  title: "Vyce Lab | Websites, CRMs, AI Automation & AI Ads",
  description:
    "Vyce Lab designs websites, Shopify stores and 3D experiences, and builds the CRMs, AI agents and automations that run behind them.",
};

type Service = { name: string; text: string; detail: string; gets: string[] };
type Group = { id: "launch" | "grow" | "automate"; name: string; line: string; services: Service[] };

export const groups: Group[] = [
  {
    id: "launch",
    name: "Launch",
    line: "We design and build the site your customers meet first.",
    services: [
      { name: "Business websites", text: "Clean, fast sites and redesigns.",
        detail: "A site that explains what you do quickly and makes it easy to get in touch.",
        gets: ["Design for phone and desktop", "Pages your team can edit", "Search basics set up"] },
      { name: "Landing pages", text: "One page, built for one offer.",
        detail: "A single page for one campaign, product or offer, with one clear action.",
        gets: ["Page design and wording", "Forms and tracking", "Versions to test"] },
      { name: "Shopify stores", text: "New stores, redesigns and speed fixes.",
        detail: "A new store, a better-looking one, or a faster one.",
        gets: ["Theme design and build", "Product and collection setup", "Speed fixes"] },
      { name: "Figma design to website", text: "Bring a design, or let us draw it.",
        detail: "Give us your Figma file and we build it to match. No design yet? We can draw it first.",
        gets: ["Matched to your design", "Works on every screen", "Clean, reusable code"] },
      { name: "3D websites", text: "Interactive sites like this one.",
        detail: "Interactive 3D that shows off a product or a brand, and still loads quickly.",
        gets: ["Custom 3D objects", "Scroll and cursor motion", "Lighter setup for phones"] },
    ],
  },
  {
    id: "grow",
    name: "Grow",
    line: "Ads, emails and search that bring the right people to that site.",
    services: [
      { name: "AI ads and AI UGC ads", text: "Fresh video and image ads every month.",
        detail: "Video and image ads made with AI, so you can test more ideas without a film shoot.",
        gets: ["Hooks and scripts", "Video and image ads", "New versions every month"] },
      { name: "Klaviyo email marketing", text: "Designed emails, flows and campaigns.",
        detail: "Emails designed in Figma, then built and automated in Klaviyo.",
        gets: ["Welcome and cart flows", "Campaign design", "Lists and segments"] },
      { name: "SEO and GEO", text: "Built to be found on Google and in AI answers.",
        detail: "We make your site easy for Google to rank and for AI assistants to understand and quote.",
        gets: ["Technical fixes", "Page and content plan", "Structured data"] },
    ],
  },
  {
    id: "automate",
    name: "Automate",
    line: "Systems that keep work moving while you do something else.",
    services: [
      { name: "CRM systems", text: "A working base, shaped to your business.",
        detail: "Start from a working base, then shape it to the way your team sells and serves.",
        gets: ["Leads, deals and customers", "Tasks and reminders", "Reports you will use"] },
      { name: "AI agents and automation", text: "Enquiries, follow-ups, quotes and invoices.",
        detail: "Agents that answer enquiries, chase follow-ups and prepare quotes for you to approve.",
        gets: ["Website and WhatsApp agents", "Quote and invoice steps", "A person can always step in"] },
      { name: "Custom systems", text: "Portals, dashboards and integrations.",
        detail: "When off-the-shelf software does not fit, we build the part that is missing.",
        gets: ["Customer portals", "Dashboards", "Links between your tools"] },
    ],
  },
];

/* Photos: put the file in public/team and add its path, e.g. photo: "/team/rajat-malviya.jpg". */
export const team: { name: string; photo?: string }[] = [
  { name: "Rajat Malviya" },
  { name: "Nidhi Malviya" },
  { name: "Bhuvnesh Gupta" },
  { name: "Deepak Rai" },
  { name: "Ujjwal Karma" },
  { name: "Piyush Chouhan" },
  { name: "Shivam Parmarthi" },
];

/** The paint trail that follows the cursor. Hidden for now: set to true to bring it back. */
export const showPaint: boolean = false;

/** The contact form writes to `email`. `emails` are all shown on the Contact page. WhatsApp: digits only, with country code. */
export const contact = {
  email: "support@vycelab.com",
  emails: ["support@vycelab.com", "rajat@vycelab.com", "aman@vycelab.com"],
  whatsapp: "",
};

export const address = {
  lines: ["WeWork Galaxy, 43 Residency Road", "Ashok Nagar, Bengaluru", "Karnataka 560025, India"],
  schema: {
    "@type": "PostalAddress",
    streetAddress: "WeWork Galaxy, 43 Residency Road, Ashok Nagar",
    addressLocality: "Bengaluru",
    addressRegion: "Karnataka",
    postalCode: "560025",
    addressCountry: "IN",
  },
};

export const pages = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/import-export-australia-new-zealand", label: "Import/Export" },
  { href: "/about", label: "About" },
];
