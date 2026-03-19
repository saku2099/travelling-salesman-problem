const cities = {
  kaupungit: [
    { nimi: "Helsinki", latitude: 60.1699, longitude: 24.9384 },
    { nimi: "Espoo", latitude: 60.2055, longitude: 24.6559 },
    { nimi: "Tampere", latitude: 61.4982, longitude: 23.7610 },
    { nimi: "Turku", latitude: 60.4518, longitude: 22.2666 },
    { nimi: "Oulu", latitude: 65.0121, longitude: 25.4651 },
    { nimi: "Jyväskylä", latitude: 62.2426, longitude: 25.7475 },
    { nimi: "Lahti", latitude: 60.9827, longitude: 25.6612 },
    { nimi: "Kuopio", latitude: 62.8925, longitude: 27.677 },
    { nimi: "Pori", latitude: 61.484, longitude: 21.7972 },
    { nimi: "Lappeenranta", latitude: 61.0587, longitude: 28.1887 }
  ]
};

const R = 6371;

function toRad(deg) {
  return deg * Math.PI / 180;
}

function distance(a, b) {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const aVal =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(aVal), Math.sqrt(1 - aVal));

  return R * c;
}

function buildDistanceMatrix(cities) {
  const n = cities.length;
  const matrix = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) matrix[i][j] = distance(cities[i], cities[j]);
    }
  }

  return matrix;
}

function tsp(cities) {
  const n = cities.length;
  const dist = buildDistanceMatrix(cities);

  const memo = new Map();
  const parent = new Map();

  function visit(mask, pos) {
    const key = `${mask}-${pos}`;

    if (memo.has(key)) return memo.get(key);

    if (mask === (1 << n) - 1) {
      return dist[pos][0];
    }

    let ans = Infinity;
    let bestCity = -1;

    for (let city = 0; city < n; city++) {
      if ((mask & (1 << city)) === 0) {
        const newCost =
          dist[pos][city] + visit(mask | (1 << city), city);

        if (newCost < ans) {
          ans = newCost;
          bestCity = city;
        }
      }
    }

    parent.set(key, bestCity);
    memo.set(key, ans);

    return ans;
  }

  const minCost = visit(1, 0);

  let mask = 1;
  let pos = 0;
  const route = [cities[0].nimi];

  while (true) {
    const key = `${mask}-${pos}`;
    const next = parent.get(key);

    if (next === undefined || next === -1) break;

    route.push(cities[next].nimi);
    mask |= 1 << next;
    pos = next;
  }

  route.push(cities[0].nimi);

  return { route, distance: minCost };
}

const result = tsp(cities.kaupungit);

console.log("optimaalinen reitti:");
console.log(result.route.join(" > "));
console.log("matka:", result.distance.toFixed(2), "km");