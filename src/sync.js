const { getAllServers } = require("./ptero");
const { setMapping } = require("./mapping");

async function buildMapping() {
  const servers = await getAllServers();
  const map = {};

  for (const s of servers) {
    const a = s.attributes;
    if (a.identifier && a.id) {
      map[a.identifier.toLowerCase()] = a.id;
    }
  }

  setMapping(map);
  console.log(`🔄 Mapping updated (${Object.keys(map).length})`);
}

function startAutoSync() {
  setInterval(buildMapping, 5 * 60 * 1000);
}

module.exports = { buildMapping, startAutoSync };
