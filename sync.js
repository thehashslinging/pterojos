const { getAllServers } = require("./ptero");
const mapping = require("./mapping");

async function buildMapping() {
  const servers = await getAllServers();
  const map = {};

  for (const s of servers) {
    const a = s.attributes;
    if (a.identifier && a.id) {
      map[a.identifier.toLowerCase()] = a.id;
    }
  }

  mapping.setMapping(map);
  console.log(`✅ Mapping updated: ${mapping.size()} server`);
}

module.exports = { buildMapping };
