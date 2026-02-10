require("dotenv").config({ path: "./config/.env" });

const { Client, GatewayIntentBits } = require("discord.js");
const { buildMapping } = require("./sync");
const { handleInteraction } = require("./interactions");
const { registerPaymentListener } = require("./payment");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const ORDERS = new Map();

const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

client.once("ready", async () => {
  console.log(`✅ Login sebagai ${client.user.tag}`);

  await buildMapping();
  setInterval(buildMapping, 5 * 60 * 1000);

  const channel = await client.channels.fetch(process.env.CHANNEL_ID);

  const cekBtn = new ButtonBuilder()
    .setCustomId("cek_server")
    .setLabel("🔍 Cek Server")
    .setStyle(ButtonStyle.Primary);

  await channel.send({
    content: "Klik tombol di bawah untuk cek server:",
    components: [new ActionRowBuilder().addComponents(cekBtn)],
  });
});


client.on("interactionCreate", (i) =>
  handleInteraction(i, client, ORDERS)
);

registerPaymentListener(
  client,
  process.env.PAYMENT_CHANNEL_ID,
  ORDERS
);

client.login(process.env.DISCORD_TOKEN);
