require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder,
  InteractionType,
} = require("discord.js");

const { getServerById } = require("./ptero");
const { getServerId } = require("./mapping");
const { buildMapping } = require("./sync");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

// ===================
// HELPERS
// ===================
function formatStatus(data) {
  if (data.suspended) return "🔴 Suspended";
  if (data.status) return `🟢 ${data.status}`;
  return "🟢 Active";
}

// ===================
// READY
// ===================
client.once("ready", async () => {
  console.log(`✅ Login sebagai ${client.user.tag}`);

  await buildMapping();
  setInterval(buildMapping, 5 * 60 * 1000); // auto sync 5 menit

  const channel = await client.channels.fetch("1217336522257203293"); // GANTI
  if (!channel) return;

  const button = new ButtonBuilder()
    .setCustomId("cek_server")
    .setLabel("🔍 Cek Server")
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder().addComponents(button);

  await channel.send({
    content: "Klik tombol di bawah untuk cek server:",
    components: [row],
  });
});

// ===================
// INTERACTION
// ===================
client.on("interactionCreate", async (interaction) => {
  // BUTTON
  if (interaction.isButton() && interaction.customId === "cek_server") {
    const modal = new ModalBuilder()
      .setCustomId("modal_server")
      .setTitle("Cek Server Pterodactyl");

    const input = new TextInputBuilder()
      .setCustomId("uuidshort")
      .setLabel("UUID Short")
      .setStyle(TextInputStyle.Short)
      .setMinLength(8)
      .setMaxLength(8)
      .setRequired(true);

    modal.addComponents(new ActionRowBuilder().addComponents(input));

    return interaction.showModal(modal);
  }

  // MODAL SUBMIT
  if (
    interaction.type === InteractionType.ModalSubmit &&
    interaction.customId === "modal_server"
  ) {
    const uuidShort = interaction.fields
      .getTextInputValue("uuidshort")
      .toLowerCase();

    const serverId = getServerId(uuidShort);
    if (!serverId) {
      return interaction.reply({
        content: "❌ UUID Short tidak ditemukan",
        ephemeral: true,
      });
    }

    const data = await getServerById(serverId);
    if (!data) {
      return interaction.reply({
        content: "❌ Gagal ambil data server",
        ephemeral: true,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle(`🖥️ ${data.name}`)
      .setColor(data.suspended ? 0xe74c3c : 0x2ecc71)
      .addFields(
        { name: "Status", value: formatStatus(data), inline: true },
        { name: "UUID Short", value: uuidShort, inline: true },
        {
          name: "Description",
          value: data.description || "-",
          inline: false,
        }
      )
      .setFooter({ text: `Server ID: ${serverId}` });

    return interaction.reply({ embeds: [embed], ephemeral: true });
  }
});

client.login(process.env.DISCORD_TOKEN);
