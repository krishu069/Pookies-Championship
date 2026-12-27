// ===== EVENT INFO =====
// Basic details shown at the top of the page
const EVENT = {
  name: "Pyare Pookies Championship",
  season: "Season 1",
  game: "Smash Karts • Capture the Flag",
  stage: "Group Stage",       // change to "Semifinals" / "Final" later
  flagsToWin: 6,              // a match ends at 6 flags

  // Group stage deadline
  // Format: YEAR-MONTH-DAYTHOUR:MIN:SEC+05:30  (+05:30 = India time)
  deadline: "2026-12-31T23:59:00+05:30",
  // The same deadline in simple words (shown on the page)
  deadlineLabel: "31 December, 11:59 PM"
};

// ===== PRIZES =====
// What the winning team gets (shown in the Prizes section)
const PRIZES = {
  title: "Champion Team",
  subtitle: "1 team out of 6 will be crowned champion. All 4 players of that team get:",
  items: [
    { icon: "🎨", text: "Discord Profile Decoration (worth $4.99)" },
    { icon: "👑", text: "Special \"Event Winners\" role for 1 week" }   // \" = a quote mark inside the text
  ],
  sponsor: "Nox"
};

// ===== EVENT CREW =====
// The people behind the event
// credit = the short words used in the header line ("Sponsored by Nox")
const CREW = [
  { name: "Nox",     emoji: "🎁", role: "Owner • Sponsor",            credit: "Sponsored by" },
  { name: "Krish",   emoji: "🎙️", role: "Founder • Host",             credit: "Hosted by" },
  { name: "Logical", emoji: "🛠️", role: "Girl Owner • Event Manager", credit: "Managed by" }
];

// A small memory line shown under the crew
const CREW_MEMORY = "Season 1 of the Pyare Pookies Championship was brought to life by these three, together. ☁️🕊️";

// ===== TEAMS =====
// id      = short unique name used in MATCHES (lowercase, no spaces)
// captain = team is named after its captain
// color   = team color (same as the auction "Final Teams" poster)
// players = the 3 players bought in the auction, with their price
const TEAMS = [
  // ---- Group A ----
  {
    id: "juliet", name: "Juliet", group: "A", emoji: "🌹", color: "#a87bff",
    captain: "Juliet",
    players: [
      { name: "Chimku", price: "1.8 CR" },
      { name: "Baby",   price: "1.1 CR" },
      { name: "Pika",   price: "10 L" }
    ]
  },
  {
    id: "antonio", name: "Antonio", group: "A", emoji: "🦁", color: "#ff5a3c",
    captain: "Antonio",
    players: [
      { name: "Scper", price: "1.2 CR" },
      { name: "Ride",  price: "1.1 CR" },
      { name: "Adric", price: "70 L" }
    ]
  },
  {
    id: "jhumki", name: "Jhumki", group: "A", emoji: "✨", color: "#ff5ca8",
    captain: "Jhumki",
    players: [
      { name: "Krishu", price: "2 CR" },
      { name: "Kazy",   price: "70 L" },
      { name: "Ozy",    price: "30 L" }
    ]
  },
  // ---- Group B ----
  {
    id: "krishna", name: "Krishna", group: "B", emoji: "🦚", color: "#4f8dff",
    captain: "Krishna",
    players: [
      { name: "Ghosty",  price: "2.3 CR" },
      { name: "Raw Tai", price: "20 L" },
      { name: "Nox",     price: "50 L" }
    ]
  },
  {
    id: "samosi", name: "Samosi", group: "B", emoji: "🥟", color: "#ff8a1f",
    captain: "Samosi",
    players: [
      { name: "Monster", price: "1.9 CR" },
      { name: "Logical", price: "90 L" },
      { name: "Humpty",  price: "20 L" }
    ]
  },
  {
    id: "oikava", name: "Oikava", group: "B", emoji: "🏐", color: "#1fc9b0",
    captain: "Oikava",
    players: [
      { name: "Vedant", price: "2 CR" },
      { name: "Amster", price: "90 L" },
      { name: "Nitu",   price: "10 L" }
    ]
  }
];

// ===== MATCHES =====
// score1 = flags of team1, score2 = flags of team2
// null means "not played yet"
// After a match, fill like: score1: 6, score2: 2, mvp: "PlayerName"
const MATCHES = [
  // Group A
  { group: "A", team1: "juliet",  team2: "antonio", score1: null, score2: null, mvp: "" },
  { group: "A", team1: "antonio", team2: "jhumki",  score1: null, score2: null, mvp: "" },
  { group: "A", team1: "jhumki",  team2: "juliet",  score1: null, score2: null, mvp: "" },
  // Group B
  { group: "B", team1: "krishna", team2: "samosi",  score1: null, score2: null, mvp: "" },
  { group: "B", team1: "samosi",  team2: "oikava",  score1: null, score2: null, mvp: "" },
  { group: "B", team1: "oikava",  team2: "krishna", score1: null, score2: null, mvp: "" }
];