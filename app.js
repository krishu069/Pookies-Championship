// ===== SMALL HELPERS =====

// Finds a team object using its id. Example: getTeam("juliet")
function getTeam(id) {
  return TEAMS.find(function (team) {
    return team.id === id;
  });
}

// A match is "played" only when both scores are filled (not null)
function isPlayed(match) {
  return match.score1 !== null && match.score2 !== null;
}

// Has the group stage deadline already passed? (true / false)
function isDeadlinePassed() {
  return Date.now() > new Date(EVENT.deadline).getTime();
}

// Shows a number with a sign: 4 → "+4", -4 → "-4", 0 → "0"
function withSign(num) {
  return num > 0 ? '+' + num : String(num);
}

// ===== POINTS TABLE CALCULATION =====
// Builds the sorted table for one group ("A" or "B")
// Ranking rule: Wins → Margin → Total flags → (still tied = Decider match)
function calculateTable(group) {

  // Step 1: create an empty stats row for every team in this group
  const rows = TEAMS
    .filter(function (team) { return team.group === group; })
    .map(function (team) {
      return { team: team, played: 0, won: 0, lost: 0, flagsFor: 0, flagsAgainst: 0 };
    });

  // Small helper: find the row of a team by its id
  function rowOf(id) {
    return rows.find(function (row) { return row.team.id === id; });
  }

  // Step 2: go through every played match of this group and add up the stats
  MATCHES.forEach(function (match) {
    if (match.group !== group || !isPlayed(match)) return;

    const r1 = rowOf(match.team1);
    const r2 = rowOf(match.team2);
    if (!r1 || !r2) return;          // safety: skip if a team id has a typo

    r1.played++;
    r2.played++;

    // Flags scored (for) and flags conceded (against)
    r1.flagsFor += match.score1;
    r1.flagsAgainst += match.score2;
    r2.flagsFor += match.score2;
    r2.flagsAgainst += match.score1;

    // Count wins and losses
    if (match.score1 > match.score2) {
      r1.won++;
      r2.lost++;
    } else if (match.score2 > match.score1) {
      r2.won++;
      r1.lost++;
    }
  });

  // Step 3: margin = flags scored minus flags conceded
  // (a 6-2 win gives +4, the 6-2 loss gives -4, and all matches add up)
  rows.forEach(function (row) {
    row.margin = row.flagsFor - row.flagsAgainst;
  });

  // Step 4: sort → more wins first, then better margin, then more total flags
  rows.sort(function (a, b) {
    if (b.won !== a.won) return b.won - a.won;
    if (b.margin !== a.margin) return b.margin - a.margin;
    return b.flagsFor - a.flagsFor;
  });

  return rows;
}

// Are two table rows tied on everything (wins, margin and flags)?
function isFullTie(a, b) {
  return a.won === b.won && a.margin === b.margin && a.flagsFor === b.flagsFor;
}

// Have all matches of this group been played?
function isGroupDone(group) {
  return MATCHES
    .filter(function (match) { return match.group === group; })
    .every(isPlayed);
}

// ===== SHOW THE POINTS TABLE =====
function renderTable(group) {
  const rows = calculateTable(group);

  // Table head: # | Team | P | W | L | M | F
  let html = '<table class="points"><thead><tr>' +
    '<th>#</th><th class="left">Team</th><th>P</th><th>W</th><th>L</th><th>M</th><th>F</th>' +
    '</tr></thead><tbody>';

  rows.forEach(function (row, index) {
    const qualified = index < 2;     // top 2 go to the semifinals

    html += '<tr class="' + (qualified ? 'qualify' : '') + '">' +
      '<td><span class="rank">' + (index + 1) + '</span></td>' +
      '<td class="left">' + row.team.emoji + ' ' + row.team.name + '</td>' +
      '<td>' + row.played + '</td>' +
      '<td class="pts">' + row.won + '</td>' +
      '<td>' + row.lost + '</td>' +
      '<td>' + withSign(row.margin) + '</td>' +
      '<td>' + row.flagsFor + '</td>' +
      '</tr>';
  });

  html += '</tbody></table>';

  // If the group is finished and 2nd and 3rd are tied on everything,
  // nobody knows who qualifies → they need a decider match
  if (isGroupDone(group) && rows.length >= 3 && isFullTie(rows[1], rows[2])) {
    html += '<p class="decider">🎲 Decider match needed: ' +
      rows[1].team.name + ' vs ' + rows[2].team.name + '</p>';
  }

  // Put the finished table inside the right div (table-A or table-B)
  document.getElementById('table-' + group).innerHTML = html;
}

// ===== SHOW THE SEMIFINALS =====
// Cross-group: A1 vs B2 and B1 vs A2
function renderSemis() {
  const a = calculateTable('A');
  const b = calculateTable('B');

  // Confirmed only when every group match is played
  const allDone = MATCHES.every(isPlayed);
  document.getElementById('semi-status').textContent =
    allDone ? '✅ Confirmed' : '🔮 Projected (if the groups ended now)';

  // Builds one semifinal line: "team vs team"
  function semiLine(t1, label1, t2, label2) {
    return '<div class="semi">' +
      '<span>' + t1.team.emoji + ' ' + t1.team.name + ' <small>(' + label1 + ')</small></span>' +
      '<span class="vs">VS</span>' +
      '<span>' + t2.team.emoji + ' ' + t2.team.name + ' <small>(' + label2 + ')</small></span>' +
      '</div>';
  }

  document.getElementById('semis').innerHTML =
    semiLine(a[0], 'A1', b[1], 'B2') +
    semiLine(b[0], 'B1', a[1], 'A2');
}

// ===== SHOW ALL MATCHES =====
function renderMatches() {
  const late = isDeadlinePassed();   // checked once for all matches
  let html = '';

  MATCHES.forEach(function (match) {
    const t1 = getTeam(match.team1);
    const t2 = getTeam(match.team2);
    if (!t1 || !t2) return;            // skip if a team id has a typo

    const played = isPlayed(match);

    // Who won? (only if the match is played)
    const t1Won = played && match.score1 > match.score2;
    const t2Won = played && match.score2 > match.score1;

    // Middle part: score if played, "VS" if not
    const middle = played
      ? '<span class="score">' + match.score1 + ' – ' + match.score2 + '</span>'
      : '<span class="vs">VS</span>';

    // Bottom line changes with the match status
    let meta = 'Group ' + match.group + ' • ';
    if (played) {
      const margin = Math.abs(match.score1 - match.score2);    // e.g. 6-2 → 4
      meta += 'Margin ±' + margin;
      if (match.mvp) meta += ' • ⭐ MVP: ' + match.mvp;
    } else if (late) {
      meta += '<span class="overdue">⚠️ Deadline passed</span>';
    } else {
      meta += '⏳ Play before ' + EVENT.deadlineLabel;
    }

    html += '<div class="card">' +
      '<div class="match-row">' +
        '<span class="match-team ' + (t1Won ? 'winner' : '') + '">' + t1.emoji + ' ' + t1.name + (t1Won ? ' 🏅' : '') + '</span>' +
        middle +
        '<span class="match-team right ' + (t2Won ? 'winner' : '') + '">' + (t2Won ? '🏅 ' : '') + t2.name + ' ' + t2.emoji + '</span>' +
      '</div>' +
      '<p class="match-meta">' + meta + '</p>' +
      '</div>';
  });

  document.getElementById('matches').innerHTML = html;
}

// ===== SHOW TEAM CARDS =====
function renderTeams() {
  let html = '';

  TEAMS.forEach(function (team) {
    // Turn each player object into a <li>: name on the left, price on the right
    const playersHtml = team.players.map(function (player) {
      return '<li class="player-row">' +
        '<span>🎮 ' + player.name + '</span>' +
        '<span class="price">' + player.price + '</span>' +
        '</li>';
    }).join('');

    // Inline style gives each card its own team color on the top border
    html += '<div class="card" style="border-top: 6px solid ' + team.color + ';">' +
      '<h3>' + team.emoji + ' ' + team.name + '</h3>' +
      '<span class="tag">Group ' + team.group + '</span>' +
      '<ul class="team-list">' +
        '<li class="player-row"><span>👑 <strong>' + team.captain + '</strong></span><span class="price">Captain</span></li>' +
        playersHtml +
      '</ul>' +
      '</div>';
  });

  document.getElementById('teams').innerHTML = html;
}

// ===== SHOW MVP LEADERBOARD =====
function renderMVPs() {
  const counts = {};   // example result: { "Ghosty": 2, "Vedant": 1 }

  // Count how many times each player was MVP
  MATCHES.forEach(function (match) {
    if (isPlayed(match) && match.mvp) {
      counts[match.mvp] = (counts[match.mvp] || 0) + 1;
    }
  });

  // Turn the object into a list and sort by most MVPs
  const list = Object.keys(counts).map(function (name) {
    return { name: name, count: counts[name] };
  }).sort(function (a, b) {
    return b.count - a.count;
  });

  const box = document.getElementById('mvps');

  // No MVPs yet? Show a friendly message
  if (list.length === 0) {
    box.innerHTML = '<p class="note">No MVPs yet. First match coming soon! ☁️</p>';
    return;
  }

  // Build one row per player
  box.innerHTML = list.map(function (item, index) {
    const medal = ['🥇', '🥈', '🥉'][index] || '⭐';   // medals for top 3
    return '<div class="mvp-row"><span>' + medal + ' ' + item.name + '</span><span>' + item.count + '×</span></div>';
  }).join('');
}

// ===== SHOW PRIZES =====
function renderPrizes() {
  // Turn each prize into a <li> with its icon
  const itemsHtml = PRIZES.items.map(function (item) {
    return '<li>' + item.icon + ' ' + item.text + '</li>';
  }).join('');

  document.getElementById('prizes').innerHTML =
    '<div class="trophy">🏆</div>' +
    '<h3>' + PRIZES.title + '</h3>' +
    '<p class="prize-sub">' + PRIZES.subtitle + '</p>' +
    '<ul class="prize-list">' + itemsHtml + '</ul>' +
    '<p class="prize-sponsor">🎁 Prizes sponsored by <b>' + PRIZES.sponsor + '</b></p>';
}

// ===== SHOW EVENT CREW + HEADER CREDITS LINE =====
function renderCrew() {
  // Header line: "🎁 Sponsored by Nox • 🎙️ Hosted by Krish • 🛠️ Managed by Logical"
  document.getElementById('credits-strip').textContent = CREW.map(function (person) {
    return person.emoji + ' ' + person.credit + ' ' + person.name;
  }).join(' • ');

  // Crew card: one row per person (emoji bubble + name + role)
  document.getElementById('crew').innerHTML = CREW.map(function (person) {
    return '<div class="crew-row">' +
      '<span class="crew-emoji">' + person.emoji + '</span>' +
      '<div>' +
        '<p class="crew-name">' + person.name + '</p>' +
        '<p class="crew-role">' + person.role + '</p>' +
      '</div>' +
      '</div>';
  }).join('');

  // The memory line under the crew
  document.getElementById('crew-memory').textContent = CREW_MEMORY;
}

// ===== SHOW HEADER INFO + STATS =====
function renderHeader() {
  // Fill event texts from data.js
  document.getElementById('event-season').textContent = EVENT.season;
  document.getElementById('event-name').textContent = EVENT.name;
  document.getElementById('event-game').textContent = EVENT.game;
  document.getElementById('event-stage').textContent = EVENT.stage;

  // Deadline written in words (under the timer and in the rules)
  document.getElementById('deadline-text').textContent = '📅 Deadline: ' + EVENT.deadlineLabel;
  document.getElementById('rules-deadline').textContent = EVENT.deadlineLabel;

  // Count played matches, matches left and total flags
  const playedMatches = MATCHES.filter(isPlayed);
  const totalFlags = playedMatches.reduce(function (sum, match) {
    return sum + match.score1 + match.score2;
  }, 0);

  document.getElementById('stat-played').textContent = playedMatches.length + '/' + MATCHES.length;
  document.getElementById('stat-left').textContent = MATCHES.length - playedMatches.length;
  document.getElementById('stat-flags').textContent = totalFlags;
}

// ===== LIVE COUNTDOWN TIMER =====
// Updates every second until the deadline
function startCountdown() {
  const title = document.getElementById('countdown-title');
  const box = document.getElementById('countdown');
  const deadline = new Date(EVENT.deadline).getTime();  // deadline in milliseconds
  let timer = null;                                     // will hold the setInterval id

  // Builds one small box, e.g. "04" over "Days"
  function timeBox(value, label) {
    const twoDigits = String(value).padStart(2, '0');   // 4 → "04"
    return '<div class="time-box"><span>' + twoDigits + '</span><small>' + label + '</small></div>';
  }

  // Runs once now, then every second
  function tick() {
    const diff = deadline - Date.now();                 // milliseconds left

    // Deadline reached: show a message and stop the timer
    if (diff <= 0) {
      title.textContent = '⌛ Group stage deadline is over';
      box.innerHTML = '';
      if (timer) clearInterval(timer);
      return false;                                     // tells us "stop"
    }

    // Convert milliseconds into days, hours, minutes and seconds
    const days = Math.floor(diff / 86400000);           // 1 day = 86,400,000 ms
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    title.textContent = '⏳ Group stage ends in';
    box.innerHTML =
      timeBox(days, 'Days') +
      timeBox(hours, 'Hours') +
      timeBox(minutes, 'Mins') +
      timeBox(seconds, 'Secs');
    return true;                                        // tells us "keep going"
  }

  // Start the repeating timer only if the deadline is still ahead
  if (tick()) {
    timer = setInterval(tick, 1000);                    // 1000 ms = 1 second
  }
}

// ===== START: run everything when the page loads =====
renderHeader();
renderCrew();
startCountdown();
renderTable('A');
renderTable('B');
renderSemis();
renderMatches();
renderTeams();
renderMVPs();
renderPrizes();