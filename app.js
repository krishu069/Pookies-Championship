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

// ===== POINTS TABLE CALCULATION =====
// Builds the sorted table for one group ("A" or "B")
function calculateTable(group) {

  // Step 1: create an empty stats row for every team in this group
  const rows = TEAMS
    .filter(function (team) { return team.group === group; })   // keep only this group's teams
    .map(function (team) {                                      // turn each team into a stats row
      return { team: team, played: 0, won: 0, lost: 0, flagsFor: 0, flagsAgainst: 0, points: 0 };
    });

  // Small helper: find the row of a team by its id
  function rowOf(id) {
    return rows.find(function (row) { return row.team.id === id; });
  }

  // Step 2: go through every match and add up the stats
  MATCHES.forEach(function (match) {
    // Skip matches from the other group or matches not played yet
    if (match.group !== group || !isPlayed(match)) return;

    const r1 = rowOf(match.team1);   // stats row of team 1
    const r2 = rowOf(match.team2);   // stats row of team 2
    if (!r1 || !r2) return;          // safety: skip if a team id has a typo

    // Both teams played one more match
    r1.played++;
    r2.played++;

    // Flags scored (for) and flags conceded (against)
    r1.flagsFor += match.score1;
    r1.flagsAgainst += match.score2;
    r2.flagsFor += match.score2;
    r2.flagsAgainst += match.score1;

    // Decide the winner and give points
    if (match.score1 > match.score2) {
      r1.won++;  r1.points += POINTS.win;
      r2.lost++; r2.points += POINTS.loss;
    } else if (match.score2 > match.score1) {
      r2.won++;  r2.points += POINTS.win;
      r1.lost++; r1.points += POINTS.loss;
    }
  });

  // Step 3: flag difference = flags scored minus flags conceded
  rows.forEach(function (row) {
    row.fd = row.flagsFor - row.flagsAgainst;
  });

  // Step 4: sort → most points first, then better FD, then more flags scored
  rows.sort(function (a, b) {
    if (b.points !== a.points) return b.points - a.points;
    if (b.fd !== a.fd) return b.fd - a.fd;
    return b.flagsFor - a.flagsFor;
  });

  return rows;
}

// ===== SHOW THE POINTS TABLE =====
function renderTable(group) {
  const rows = calculateTable(group);

  // Start building the table HTML as one long text
  let html = '<table class="points"><thead><tr>' +
    '<th>#</th><th class="left">Team</th><th>P</th><th>W</th><th>L</th><th>FD</th><th>Pts</th>' +
    '</tr></thead><tbody>';

  rows.forEach(function (row, index) {
    const qualified = index < 2;                           // top 2 go to semis
    const fdText = row.fd > 0 ? '+' + row.fd : row.fd;     // show +3 instead of 3

    html += '<tr class="' + (qualified ? 'qualify' : '') + '">' +
      '<td><span class="rank">' + (index + 1) + '</span></td>' +
      '<td class="left">' + row.team.emoji + ' ' + row.team.name + '</td>' +
      '<td>' + row.played + '</td>' +
      '<td>' + row.won + '</td>' +
      '<td>' + row.lost + '</td>' +
      '<td>' + fdText + '</td>' +
      '<td class="pts">' + row.points + '</td>' +
      '</tr>';
  });

  html += '</tbody></table>';

  // Put the finished table inside the right div (table-A or table-B)
  document.getElementById('table-' + group).innerHTML = html;
}

// ===== SHOW THE SEMIFINALS =====
// Cross-group: A1 vs B2 and B1 vs A2
function renderSemis() {
  const a = calculateTable('A');
  const b = calculateTable('B');

  // Are all group matches finished?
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

    // Bottom line: MVP if played, "Upcoming" if not
    let meta = 'Group ' + match.group + ' • ';
    if (played) {
      meta += match.mvp ? '⭐ MVP: ' + match.mvp : 'Finished';
    } else {
      meta += '⏳ Upcoming';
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

// ===== SHOW HEADER INFO + STATS =====
function renderHeader() {
  // Fill event texts from data.js
  document.getElementById('event-season').textContent = EVENT.season;
  document.getElementById('event-name').textContent = EVENT.name;
  document.getElementById('event-game').textContent = EVENT.game;
  document.getElementById('event-stage').textContent = EVENT.stage;

  // Count played matches and total flags
  const playedMatches = MATCHES.filter(isPlayed);
  const totalFlags = playedMatches.reduce(function (sum, match) {
    return sum + match.score1 + match.score2;
  }, 0);

  document.getElementById('stat-played').textContent = playedMatches.length + '/' + MATCHES.length;
  document.getElementById('stat-flags').textContent = totalFlags;
  document.getElementById('stat-teams').textContent = TEAMS.length;

  // Rules line under the tables
  document.getElementById('rules-note').textContent =
    'Win = ' + POINTS.win + ' pts • First to ' + EVENT.flagsToWin + ' flags • Tie-breaker: Flag Difference (FD) • Top 2 of each group → Semifinals';
}

// ===== START: run everything when the page loads =====
renderHeader();
renderTable('A');
renderTable('B');
renderSemis();
renderMatches();
renderTeams();
renderMVPs();