// Each round contains [count, rank] pairs in spawn order.
const campaign = [
  [[14, 1]], // 1
  [[30, 1]], // 2
  [
    [10, 1],
    [4, 2],
    [5, 1],
    [4, 2],
  ], // 3
  [
    [5, 1],
    [12, 2],
    [5, 1],
    [12, 2],
  ], // 4
  [
    [10, 1],
    [8, 2],
    [12, 1],
    [20, 2],
  ], // 5
  [
    [13, 1],
    [7, 3],
    [8, 3],
  ], // 6
  [[50, 2]], // 7
  [
    [9, 1],
    [16, 2],
    [9, 1],
    [7, 2],
    [9, 1],
    [7, 2],
  ], // 8
  [
    [20, 2],
    [15, 3],
    [12, 2],
  ], // 9
  [[32, 3]], // 10
  [
    [12, 3],
    [7, 4],
    [4, 4],
  ], // 11
  [[1, 8]], // 12
  [
    [18, 2],
    [18, 1],
    [30, 3],
    [20, 2],
  ], // 13
  [
    [1, 8],
    [12, 4],
  ], // 14
  [
    [8, 4],
    [6, 3],
    [8, 4],
    [8, 3],
    [5, 4],
  ], // 15
  [
    [35, 3],
    [15, 4],
    [9, 2],
    [7, 4],
  ], // 16
  [
    [20, 2],
    [55, 3],
    [10, 4],
  ], // 17
  [
    [30, 2],
    [25, 4],
    [28, 3],
  ], // 18
  [
    [45, 3],
    [25, 4],
  ], // 19
  [[5, 7]], // 20
  [
    [17, 4],
    [10, 2],
    [27, 4],
    [10, 3],
    [30, 3],
  ], // 21
  [[50, 4]], // 22
  [
    [30, 4],
    [35, 3],
    [30, 4],
  ], // 23
  [
    [30, 3],
    [45, 4],
    [26, 3],
    [20, 2],
  ], // 24
  [
    [20, 4],
    [15, 5],
    [22, 4],
  ], // 25
  [
    [80, 4],
    [15, 5],
    [20, 4],
    [14, 7],
  ], // 26
  [[35, 5]], // 27
  [
    [19, 5],
    [16, 6],
  ], // 28
  [
    [6, 7],
    [12, 5],
    [14, 6],
  ], // 29
  [
    [60, 4],
    [28, 5],
  ], // 30
  [[2, 9]], // 31
  [
    [20, 4],
    [16, 6],
    [22, 5],
  ], // 32
  [
    [60, 5],
    [3, 9],
  ], // 33
  [
    [25, 5],
    [25, 6],
    [50, 4],
    [4, 9],
  ], // 34
  [[12, 8]], // 35
  [
    [11, 5],
    [12, 4],
    [10, 5],
    [10, 7],
    [12, 6],
    [9, 5],
  ], // 36
  [[1, 10]], // 37
  [
    [1, 9],
    [60, 4],
    [50, 5],
    [4, 9],
  ], // 38
  [
    [50, 4],
    [22, 5],
    [22, 6],
    [10, 7],
    [9, 8],
    [25, 6],
  ], // 39
  [
    [64, 5],
    [5, 9],
  ], // 40
  [
    [18, 6],
    [14, 7],
    [16, 8],
  ], // 41
  [
    [10, 9],
    [100, 4],
    [54, 5],
  ], // 42
  [
    [23, 8],
    [20, 7],
    [5, 9],
  ], // 43
  [
    [5, 9],
    [130, 5],
    [1, 10],
  ], // 44
  [
    [11, 9],
    [90, 6],
  ], // 45
  [
    [12, 8],
    [8, 9],
    [38, 7],
    [18, 8],
  ], // 46
  [
    [20, 5],
    [40, 6],
    [6, 9],
    [18, 7],
    [15, 8],
    [6, 9],
  ], // 47
  [
    [25, 8],
    [30, 6],
    [30, 5],
    [25, 7],
    [12, 8],
  ], // 48
  [
    [5, 9],
    [34, 8],
    [17, 9],
  ], // 49
  [
    [8, 9],
    [13, 8],
    [6, 7],
    [5, 9],
    [7, 8],
    [6, 7],
    [9, 8],
    [4, 7],
    [9, 8],
    [2, 10],
  ], // 50
];

function buildWaves(game) {
  const waves = campaign.map((groups) => groups.flatMap(([count, rank]) => Array(count).fill(rank)));
  const bonus = { easy: 0, medium: 3, hard: 7 }[game.diff];
  for (let round = 51; round < 150; round++) {
    const wave = [];
    for (let group = 0; group < round - 43; group++) {
      const roll = game.random(round) + bonus;
      const rank = roll > 47 ? 10 : roll > 39 ? 9 : roll > 29 ? 8 : roll > 16 ? 7 : roll > 10 ? 6 : 5;
      const count =
        rank === 10 ? Math.round((round - 50) / 3) : rank === 9 ? round - 42 : rank === 8 ? round - 40 : 10;
      for (let i = 0; i < count; i++) wave.push(rank);
    }
    waves.push(wave);
  }
  return waves;
}

const roundHints = {
  1: "Pop, pop, pop. Too easy.",
  6: "50 blues heading down next.",
  7: "The Pop Count under the tower name is how many bloons that thing has popped.",
  9: "Road spikes are good for getting those bloons that slip through your defenses.",
  10: "To recap, yellows spawn, greens, that spawn blues, that spawn reds. Yellows move very fast.",
  11: "Rainbow bloons are fast and mean, and have 2 blacks and 2 whites in them.",
  13: "The permafrost and snap freeze upgrades for Ice Towers are powerful, you should try them.",
  14: "Try not to rely on road spikes too much, they don\'t earn as much as they cost.",
  15: "Strategies that work well on some tracks may not work well on others.",
  16: "You can play any of the tracks on Easy Medium or Hard difficulties. How cool is that?",
  18: "Thermite allows boomerangs to pop lead bloons.",
  19: "Lead bloons move slowly, but they are immune to sharp objects. You need to use bombs or similar.",
  21: "Monkey glue is good on levels with multiple paths - you can split the oncoming streams.",
  22: "Next level will be a doozy.",
  24: "Monkey beacons do not attack, they just increase the range of all stuff in their radius.",
  26: "Some tracks are hard on easy, and others are easy on hard. Ain\'t life funny.",
  27: "In BTD3, every tower type has 4 upgrades, split into 2 upgrade paths.",
  29: "Black bloons are immune to bombs, white ones are immune to freezing.",
  30: "Did you know the bomb missile upgrade also gives a slight fire rate increase?",
  32: "60 black bloons followed by 3 brown coming up.",
  33: "Enjoying the brown bloons? They\'re ceramic, so they take several hits to pop. They have rainbows in them too :)",
  36: "Beware the M.O.A.B - its coming next level.",
  37: "M.O.A.B stands for Massive Ornary Air Blimp, not Mother Of All Bloons. Either way, it brings pain.",
  40: "If you manage to beat level 50, you can opt to play on in \'free play\' mode until you run out of lives.",
  41: "Need a cash injection? Heres 100 yellows - right after 9 browns. Sorry, it is level 42 after all.",
  43: "If a M.O.A.B escapes, it\'s game over. Yes, that sucker will eat all your lives.",
  44: "Rainbows, browns, then 100 straight whites.",
  46: "Super monkey plasma shoots even faster than laser vision.",
  48: "Nicely done. Getting difficult yet?",
  49: "Here comes the final level. It\'s hard. Don\'t forget if you win you can play on in free play mode.",
};
