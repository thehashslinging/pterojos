const axios = require("axios");

const PTERO_URL = process.env.PTERO_URL;
const API_KEY = process.env.PTERO_API_KEY;

if (!PTERO_URL || !API_KEY) {
  throw new Error("❌ PTERO_URL / PTERO_API_KEY belum kebaca");
}

const client = axios.create({
  baseURL: `${PTERO_URL}/api/application`,
  headers: {
    Authorization: `Bearer ${API_KEY}`,
    Accept: "Application/vnd.pterodactyl.v1+json",
  },
  timeout: 10000,
});

async function getServerById(id) {
  try {
    const res = await client.get(`/servers/${id}`);
    return res.data.attributes;
  } catch (e) {
    return null;
  }
}

async function getAllServers() {
  let page = 1;
  let result = [];

  while (true) {
    const res = await client.get("/servers", {
      params: { per_page: 100, page },
    });

    result.push(...res.data.data);

    const pg = res.data.meta.pagination;
    if (pg.current_page >= pg.total_pages) break;

    page++;
  }

  return result;
}

module.exports = { getServerById, getAllServers };
