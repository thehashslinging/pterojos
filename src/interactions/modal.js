const { EmbedBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle } =
  require("discord.js");

const { getServerById } = require("../ptero");
const { getServerId } = require("../mapping");

function addMonths(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDate();
  d.setMonth(d.getMonth() + 1);
  if (d.getDate() < day) d.setDate(0);
  return d.toISOString().slice(0, 10);
}

async function handleModal(i) {
  const uuid = i.fields.getTextInputValue("uuid").toLowerCase();
  const serverId = getServerId(uuid);

  if (!serverId) {
    return i.reply({ content: "❌ Server tidak ditemukan", ephemeral: true });
  }

  const data = await getServerById(serverId);

  const embed = new EmbedBuilder()
    .setTitle("🔁 Perpanjang Server")
    .setColor(0x3498db)
    .addFields(
      { name: "Nama", value: data.name },
      { name: "Aktif Sampai", value: data.exp_date || "-" },
      {
        name: "Setelah Perpanjang",
        value: data.exp_date ? addMonths(data.exp_date) : "-",
      }
    );

  const btn = new ButtonBuilder()
    .setCustomId(`extend_${serverId}`)
    .setLabel("💳 Bayar")
    .setStyle(ButtonStyle.Success);

  return i.reply({
    embeds: [embed],
    components: [new ActionRowBuilder().addComponents(btn)],
    ephemeral: true,
  });
}

module.exports = { handleModal };
