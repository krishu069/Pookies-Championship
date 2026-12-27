// ===== EVENT INFO =====
// Basic details shown at the top of the page
const EVENT = {
  name: "Pyare Pookies Championship",
  season: "Season 1",
  game: "Smash Karts • Capture the Flag",
  stage: "Group Stage",       // change to "Semifinals" / "Final" later
  flagsToWin: 6               // a match ends at 6 flags
};

// ===== POINTS RULES =====
// How many points a team gets for a win and for a loss
const POINTS = {
  win: 3,
  loss: 0
};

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
// After a match, fill like: score1: 6, score2: 4, mvp: "PlayerName"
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