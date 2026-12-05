export type DonationStatus =
  | "Available"
  | "Pending"
  | "Claimed"
  | "Completed"
  | "Expired";

export type Donation = {
  id: string;
  name: string;
  category: string;
  description: string;
  quantity: string;
  servings: number;
  image: string;
  gallery: string[];
  preparedAt: string;
  expiresAt: string;
  deadline: string;
  deadlineLabel: string;
  storage: string;
  allergens: string[];
  address: string;
  area: string;
  distanceKm: number;
  donor: string;
  donorType: string;
  donorContact: string;
  instructions: string;
  status: DonationStatus;
  claimedBy?: string;
  temperature: string;
};

const img = (id: string, extra = "") =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80${extra}`;

export const donations: Donation[] = [
  {
    id: "thali-evening",
    name: "Evening thali surplus",
    category: "Prepared meals",
    description:
      "Fresh vegetarian thalis from the dinner service — rice, sambar, poriyal, and curd. Packed in sealed steel trays after the 7pm seating.",
    quantity: "40 meals",
    servings: 40,
    image: img("photo-1585937421612-70a008356fbe"),
    gallery: [
      img("photo-1585937421612-70a008356fbe"),
      img("photo-1546833999-b9f581a1996d"),
      img("photo-1567337710282-00832b415979"),
    ],
    preparedAt: "Today, 6:40 PM",
    expiresAt: "Today, 10:30 PM",
    deadline: "Today, 8:45 PM",
    deadlineLabel: "2h 10m left",
    storage: "Keep covered at room temperature. Do not reheat more than once.",
    allergens: ["Dairy", "Mustard"],
    address: "14, 4th Block, 11th Main, Jayanagar",
    area: "Jayanagar",
    distanceKm: 2.1,
    donor: "Annapurna Kitchen",
    donorType: "Restaurant",
    donorContact: "Counter lead · Priya Rao",
    instructions: "Use the service lane beside the kitchen. Ask for Priya.",
    status: "Available",
    temperature: "Hot holding",
  },
  {
    id: "sourdough-bloom",
    name: "Sourdough & morning bakes",
    category: "Bakery",
    description:
      "Unsold country loaves, cardamom buns, and almond croissants from the morning bake. All baked after 6am and held in paper bags.",
    quantity: "26 boxes",
    servings: 52,
    image: img("photo-1509440159596-0249088772ff"),
    gallery: [
      img("photo-1509440159596-0249088772ff"),
      img("photo-1555507036-ab1f4038808a"),
      img("photo-1517433670267-08bbd4be890f"),
    ],
    preparedAt: "Today, 6:15 AM",
    expiresAt: "Tomorrow, 10:00 AM",
    deadline: "Today, 9:00 PM",
    deadlineLabel: "Closes 9:00 PM",
    storage: "Room temperature. Keep bread away from sealed plastic.",
    allergens: ["Gluten", "Dairy", "Nuts", "Eggs"],
    address: "88, 12th Main, Indiranagar",
    area: "Indiranagar",
    distanceKm: 3.4,
    donor: "Bloom Bakery",
    donorType: "Bakery",
    donorContact: "Shift baker · Neel Shah",
    instructions: "Pickup from the side door marked Staff. Boxes are stacked on the rack.",
    status: "Available",
    temperature: "Ambient",
  },
  {
    id: "banquet-biryani",
    name: "Banquet biryani trays",
    category: "Prepared meals",
    description:
      "Dum biryani from a completed lunch banquet. Cooked in sealed hotel pans, untouched guest leftovers separated out.",
    quantity: "60 portions",
    servings: 60,
    image: img("photo-1563379091339-03b21ab4a4f8"),
    gallery: [
      img("photo-1563379091339-03b21ab4a4f8"),
      img("photo-1633945274405-b6c8069047ad"),
      img("photo-1517248135467-4c7edcad34c4"),
    ],
    preparedAt: "Today, 12:20 PM",
    expiresAt: "Today, 8:00 PM",
    deadline: "Today, 6:30 PM",
    deadlineLabel: "45m left",
    storage: "Hot holding above 63°C until handover, then serve within 2 hours.",
    allergens: ["Dairy"],
    address: "The Grove Hotel, 1 Residency Road",
    area: "MG Road",
    distanceKm: 1.2,
    donor: "The Grove Hotel",
    donorType: "Hotel",
    donorContact: "Banquet kitchen · Meera Krishnan",
    instructions: "Loading bay B. Security will have your claim reference.",
    status: "Claimed",
    claimedBy: "Open Kitchen Trust",
    temperature: "Hot holding",
  },
  {
    id: "salad-dailymart",
    name: "Salad bar closeout",
    category: "Produce",
    description:
      "Washed greens, roasted vegetables, boiled eggs, and dressings from the evening salad bar. Packed in chilled gastronorms.",
    quantity: "18 kg",
    servings: 36,
    image: img("photo-1512621776951-a57141f2eefd"),
    gallery: [
      img("photo-1512621776951-a57141f2eefd"),
      img("photo-1540420773420-3366772f4999"),
      img("photo-1498837167922-ddd27525d352"),
    ],
    preparedAt: "Today, 4:00 PM",
    expiresAt: "Tomorrow, 1:00 PM",
    deadline: "Today, 9:30 PM",
    deadlineLabel: "Closes 9:30 PM",
    storage: "Refrigerate immediately at 0–4°C. Dressings packed separately.",
    allergens: ["Eggs", "Sesame", "Dairy"],
    address: "DailyMart, 22, 80 Feet Road, Koramangala",
    area: "Koramangala",
    distanceKm: 4.8,
    donor: "DailyMart Koramangala",
    donorType: "Supermarket",
    donorContact: "Floor manager · Arun Varghese",
    instructions: "Collect from the cold room door at the rear dock.",
    status: "Available",
    temperature: "Chilled",
  },
  {
    id: "pastry-saffron",
    name: "Pastry case remainder",
    category: "Bakery",
    description:
      "Fruit tarts, chocolate opera slices, and millet cookies left after the café close. Each piece is labeled with its bake time.",
    quantity: "34 pieces",
    servings: 34,
    image: img("photo-1578985545062-69928b1d9587"),
    gallery: [
      img("photo-1578985545062-69928b1d9587"),
      img("photo-1488477181946-6428a0291777"),
      img("photo-1551024601-bec78aea704b"),
    ],
    preparedAt: "Today, 8:00 AM",
    expiresAt: "Tomorrow, 8:00 AM",
    deadline: "Today, 10:00 PM",
    deadlineLabel: "Closes 10:00 PM",
    storage: "Chill tarts. Cookies can travel at room temperature.",
    allergens: ["Gluten", "Dairy", "Eggs", "Nuts"],
    address: "Saffron & Rye, 16 Lavelle Road",
    area: "Lavelle Road",
    distanceKm: 0.8,
    donor: "Saffron & Rye",
    donorType: "Café",
    donorContact: "Closing manager · Isha Menon",
    instructions: "Ring the café bell after 8pm. Boxes are behind the counter.",
    status: "Pending",
    claimedBy: "Harborlight Shelter",
    temperature: "Chilled",
  },
  {
    id: "breakfast-harbour",
    name: "Breakfast buffet remainder",
    category: "Prepared meals",
    description:
      "Idli, coconut chutney, upma, and cut fruit from the hotel breakfast. Freshly batched and held in insulated carriers.",
    quantity: "45 meals",
    servings: 45,
    image: img("photo-1630383249896-424e482df921"),
    gallery: [
      img("photo-1630383249896-424e482df921"),
      img("photo-1589301760014-d929f3979dbc"),
      img("photo-1533089860892-a7c6f0a88666"),
    ],
    preparedAt: "Today, 9:10 AM",
    expiresAt: "Today, 1:30 PM",
    deadline: "Today, 12:15 PM",
    deadlineLabel: "Passed",
    storage: "Serve warm within the expiry window. Fruit stays chilled.",
    allergens: ["Mustard", "Nuts"],
    address: "Harbour House, Whitefield Main Road",
    area: "Whitefield",
    distanceKm: 11.6,
    donor: "Harbour House",
    donorType: "Hotel",
    donorContact: "Breakfast chef · Farhan Qureshi",
    instructions: "Staff entrance on the east side. Mention claim HP-204.",
    status: "Completed",
    claimedBy: "Second Serving Collective",
    temperature: "Hot holding",
  },
  {
    id: "sandwiches-copperleaf",
    name: "Sandwich platters",
    category: "Prepared meals",
    description:
      "Wholegrain sandwiches — paneer tikka, roasted vegetable, and egg salad — made for a cancelled office order.",
    quantity: "28 sandwiches",
    servings: 28,
    image: img("photo-1528735602780-2552fd46c7af"),
    gallery: [
      img("photo-1528735602780-2552fd46c7af"),
      img("photo-1482049016688-2d3e1b311543"),
      img("photo-1553909489-cd47e0907980"),
    ],
    preparedAt: "Today, 11:00 AM",
    expiresAt: "Today, 7:00 PM",
    deadline: "Today, 5:30 PM",
    deadlineLabel: "1h 20m left",
    storage: "Keep chilled. Do not leave in a closed car.",
    allergens: ["Gluten", "Dairy", "Eggs"],
    address: "Copperleaf Café, 41 Church Street",
    area: "Church Street",
    distanceKm: 1.6,
    donor: "Copperleaf Café",
    donorType: "Café",
    donorContact: "Owner · Kabir Sethi",
    instructions: "Ask at the pastry counter. Platters are labeled SharePlate.",
    status: "Available",
    temperature: "Chilled",
  },
  {
    id: "produce-greenbasket",
    name: "Same-day produce crates",
    category: "Produce",
    description:
      "Tomatoes, spinach, bananas, and herbs pulled from the shelf at the quality cutoff. Sorted, not bruised, still cookable tonight.",
    quantity: "6 crates",
    servings: 80,
    image: img("photo-1542838132-92c53300491e"),
    gallery: [
      img("photo-1542838132-92c53300491e"),
      img("photo-1488459716781-31db52582fe9"),
      img("photo-1610348725531-843dff563e2c"),
    ],
    preparedAt: "Today, 5:30 PM",
    expiresAt: "In 2 days",
    deadline: "Tomorrow, 11:00 AM",
    deadlineLabel: "Tomorrow 11:00 AM",
    storage: "Leafy greens refrigerated. Bananas stay outside the fridge.",
    allergens: [],
    address: "Green Basket Market, 9 South End Road, Jayanagar",
    area: "Jayanagar",
    distanceKm: 2.7,
    donor: "Green Basket Market",
    donorType: "Supermarket",
    donorContact: "Produce lead · Latha Menon",
    instructions: "Dock 2. Crates are on a pallet marked SP.",
    status: "Available",
    temperature: "Mixed",
  },
  {
    id: "grill-night",
    name: "Grill service surplus",
    category: "Prepared meals",
    description:
      "Charred vegetables, herb rice, and grilled paneer from a fully booked dinner that over-prepped the pass.",
    quantity: "22 portions",
    servings: 22,
    image: img("photo-1555939594-58d7cb561ad1"),
    gallery: [
      img("photo-1555939594-58d7cb561ad1"),
      img("photo-1476224203421-9ac39bcb3327"),
    ],
    preparedAt: "Yesterday, 8:10 PM",
    expiresAt: "Yesterday, 11:30 PM",
    deadline: "Yesterday, 10:00 PM",
    deadlineLabel: "Expired",
    storage: "Was held hot. No longer safe to redistribute.",
    allergens: ["Dairy"],
    address: "The Grove Hotel, 1 Residency Road",
    area: "MG Road",
    distanceKm: 1.2,
    donor: "The Grove Hotel",
    donorType: "Hotel",
    donorContact: "Banquet kitchen · Meera Krishnan",
    instructions: "No collection. Logged for waste audit.",
    status: "Expired",
    temperature: "Hot holding",
  },
];

export const categories = ["Prepared meals", "Bakery", "Produce", "Packaged"];
export const areas = [
  "Jayanagar",
  "Indiranagar",
  "MG Road",
  "Koramangala",
  "Lavelle Road",
  "Whitefield",
  "Church Street",
];

export const partners = [
  "The Grove Hotel",
  "Bloom Bakery",
  "DailyMart",
  "Harbour House",
  "Annapurna Kitchen",
  "Green Basket",
  "Open Kitchen Trust",
  "Second Serving",
];

export const testimonials = [
  {
    quote:
      "We used to guess what the banquet kitchen could still give away. Now the claim, the volunteer, and the handover time sit on one screen before the pans cool.",
    name: "Meera Krishnan",
    role: "Banquet chef, The Grove Hotel",
    image: img("photo-1577219491135-ce391730fb2c"),
  },
  {
    quote:
      "Our shelter kitchen plans the night meal around what is actually claimable within two kilometres. The allergen notes are the part our cooks refused to live without.",
    name: "Fatima Noor",
    role: "Kitchen lead, Open Kitchen Trust",
    image: img("photo-1556910103-1c02745aae4d"),
  },
  {
    quote:
      "I take pickups after my shift. The route, the dock instructions, and the delivery contact are already on the task — I am not calling three people from the parking lane.",
    name: "Kabir Menon",
    role: "Volunteer collector, Indiranagar",
    image: img("photo-1507003211169-0a1dd7228f2d"),
  },
];

export const activity = [
  { time: "6:12 PM", text: "Open Kitchen Trust claimed Banquet biryani trays", tone: "claim" },
  { time: "5:48 PM", text: "Bloom Bakery published Sourdough & morning bakes", tone: "new" },
  { time: "4:20 PM", text: "Kabir Menon delivered Breakfast buffet remainder", tone: "done" },
  { time: "2:05 PM", text: "Harborlight Shelter requested Pastry case remainder", tone: "pending" },
  { time: "11:40 AM", text: "Grill service surplus passed its collection window", tone: "expired" },
];

export const restaurantStats = [
  { label: "Total donations", value: "128", hint: "Since March" },
  { label: "Active now", value: "4", hint: "Awaiting claim" },
  { label: "Completed", value: "109", hint: "Handed over" },
  { label: "Meals rescued", value: "6,420", hint: "This property" },
];

export const ngoStats = [
  { label: "Nearby now", value: "7", hint: "Within 5 km" },
  { label: "Active claims", value: "3", hint: "Awaiting pickup" },
  { label: "Pending pickups", value: "2", hint: "Volunteer assigned" },
  { label: "Meals received", value: "2,184", hint: "This quarter" },
];

export const volunteerStats = [
  { label: "Assigned today", value: "2", hint: "Needs a response" },
  { label: "In progress", value: "1", hint: "En route" },
  { label: "Delivered", value: "46", hint: "All time" },
  { label: "On-time rate", value: "97%", hint: "Last 30 days" },
];

export const adminStats = [
  { label: "People on SharePlate", value: "1,284", hint: "+86 this month" },
  { label: "Food businesses", value: "186", hint: "142 verified" },
  { label: "Verified NGOs", value: "64", hint: "6 awaiting review" },
  { label: "Active volunteers", value: "310", hint: "48 on duty today" },
  { label: "Donations listed", value: "4,902", hint: "All time" },
  { label: "Meals rescued", value: "48,260", hint: "18.4 tonnes" },
];

export const monthly = [
  { month: "Jul", meals: 4200, donations: 180 },
  { month: "Aug", meals: 5100, donations: 210 },
  { month: "Sep", meals: 4900, donations: 198 },
  { month: "Oct", meals: 6400, donations: 246 },
  { month: "Nov", meals: 7100, donations: 268 },
  { month: "Dec", meals: 5480, donations: 190 },
];

export const users = [
  { name: "The Grove Hotel", role: "Restaurant", area: "MG Road", status: "Verified", since: "Mar 2026" },
  { name: "Bloom Bakery", role: "Restaurant", area: "Indiranagar", status: "Verified", since: "Apr 2026" },
  { name: "Open Kitchen Trust", role: "NGO", area: "Shivajinagar", status: "Verified", since: "Feb 2026" },
  { name: "Harborlight Shelter", role: "NGO", area: "Shantinagar", status: "Pending", since: "Dec 2026" },
  { name: "Kabir Menon", role: "Volunteer", area: "Indiranagar", status: "Active", since: "May 2026" },
  { name: "Ananya Iyer", role: "Volunteer", area: "Jayanagar", status: "Active", since: "Jun 2026" },
  { name: "DailyMart Koramangala", role: "Restaurant", area: "Koramangala", status: "Verified", since: "Jan 2026" },
  { name: "Millet Table Society", role: "NGO", area: "Malleshwaram", status: "Pending", since: "Dec 2026" },
];

export const verifications = [
  {
    org: "Harborlight Shelter",
    kind: "NGO",
    submitted: "2 Dec 2026",
    contact: "Leela Joseph",
    note: "Night shelter, 80 beds. FSSAI kitchen certificate attached.",
  },
  {
    org: "Millet Table Society",
    kind: "NGO",
    submitted: "30 Nov 2026",
    contact: "R. Subramanian",
    note: "Community kitchen serving weekday lunches in Malleshwaram.",
  },
  {
    org: "Copperleaf Café",
    kind: "Restaurant",
    submitted: "1 Dec 2026",
    contact: "Kabir Sethi",
    note: "42-seat café. Trade licence and kitchen photos uploaded.",
  },
  {
    org: "North Gate Supper Club",
    kind: "Restaurant",
    submitted: "28 Nov 2026",
    contact: "Helena D'Souza",
    note: "Hotel outlet. Banquet surplus expected 4 evenings a week.",
  },
];

export const reports = [
  { id: "RP-118", from: "Open Kitchen Trust", about: "Temperature on arrival", status: "Open", when: "Today" },
  { id: "RP-114", from: "Bloom Bakery", about: "Volunteer no-show", status: "Reviewing", when: "Yesterday" },
  { id: "RP-109", from: "Ananya Iyer", about: "Dock access refused", status: "Resolved", when: "28 Nov" },
  { id: "RP-102", from: "DailyMart", about: "Claim cancelled late", status: "Resolved", when: "21 Nov" },
];

export const volunteerTasks = [
  {
    id: "task-bloom",
    donationId: "sourdough-bloom",
    status: "Assigned" as const,
    pickup: "Bloom Bakery, 88, 12th Main, Indiranagar",
    drop: "Open Kitchen Trust, Infantry Road, Shivajinagar",
    window: "Today, 7:30–8:15 PM",
    notes: "Side door. Two stacked bakery crates. Call Neel if the bell is unanswered.",
    contact: "Neel Shah · donor",
    receiver: "Fatima Noor · kitchen lead",
  },
  {
    id: "task-salad",
    donationId: "salad-dailymart",
    status: "Accepted" as const,
    pickup: "DailyMart rear dock, Koramangala",
    drop: "Second Serving Collective, Austin Town",
    window: "Today, 8:00–8:40 PM",
    notes: "Chilled crates. Bring the insulated bag from the volunteer cupboard.",
    contact: "Arun Varghese · donor",
    receiver: "Imran Ali · stores",
  },
  {
    id: "task-biryani",
    donationId: "banquet-biryani",
    status: "Picked Up" as const,
    pickup: "The Grove Hotel, loading bay B",
    drop: "Open Kitchen Trust, Infantry Road",
    window: "Today, 5:40–6:20 PM",
    notes: "Hot pans. Keep upright. Security has reference GK-441.",
    contact: "Meera Krishnan · donor",
    receiver: "Fatima Noor · kitchen lead",
  },
];

export const completedDeliveries = [
  { id: "DL-220", title: "Breakfast buffet remainder", route: "Harbour House → Second Serving", when: "Today, 11:52 AM", meals: 45 },
  { id: "DL-214", title: "Produce crates", route: "Green Basket → Millet Table", when: "Yesterday", meals: 70 },
  { id: "DL-208", title: "Pastry assortment", route: "Saffron & Rye → Harborlight", when: "27 Nov", meals: 30 },
  { id: "DL-199", title: "Thali trays", route: "Annapurna → Open Kitchen", when: "25 Nov", meals: 38 },
];

export function getDonation(id: string) {
  return donations.find((d) => d.id === id);
}

export const notifications = {
  restaurant: [
    { title: "Claim received", body: "Open Kitchen Trust claimed Banquet biryani trays.", time: "12m" },
    { title: "Pickup scheduled", body: "Kabir Menon accepted the Grove loading bay window.", time: "34m" },
    { title: "Window closing", body: "Grill service surplus expired without a claim.", time: "1d" },
  ],
  ngo: [
    { title: "New within 2 km", body: "Sandwich platters at Copperleaf Café — 28 pieces.", time: "8m" },
    { title: "Volunteer assigned", body: "Ananya Iyer is collecting the salad bar closeout.", time: "21m" },
    { title: "Handover complete", body: "Breakfast buffet remainder was marked delivered.", time: "5h" },
  ],
  volunteer: [
    { title: "New assignment", body: "Sourdough pickup at Bloom Bakery, 7:30 PM.", time: "6m" },
    { title: "Receiver ready", body: "Fatima Noor is at the Infantry Road gate.", time: "18m" },
  ],
  admin: [
    { title: "Verification queue", body: "Harborlight Shelter submitted kitchen documents.", time: "1h" },
    { title: "Report opened", body: "Open Kitchen Trust logged a temperature note.", time: "2h" },
    { title: "New business", body: "North Gate Supper Club requested a restaurant account.", time: "3d" },
  ],
};
