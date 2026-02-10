const MAP = new Map();

function setMapping(data) {
  MAP.clear();
  for (const [k, v] of Object.entries(data)) {
    MAP.set(k, v);
  }
}

function getServerId(uuidShort) {
  return MAP.get(uuidShort.toLowerCase());
}

function size() {
  return MAP.size;
}

module.exports = { setMapping, getServerId, size };
