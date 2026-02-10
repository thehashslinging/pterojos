const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
} = require("discord.js");

const { getServerById } = require("../ptero");
const { getServerId } = require("../mapping");

function createOrder(serverId, amount, thread, ORDERS) {
  const orderId = Date.now().toString();
  ORDERS.set(orderId, {
    orderId,
    serverId,
    amount,
    status: "pending",
    thread,
  });
  return orderId;
}

async function handleButton(i, client, ORDERS) {
  if (i.customId === "cek_server") {
    const modal = new ModalBuilder()
      .setCustomId("modal_server")
      .setTitle("Cek Server");

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("uuid")
          .setLabel("UUID Short")
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
      )
    );

    return i.showModal(modal);
  }

  if (i.customId.startsWith("extend_")) {
    const serverId = i.customId.split("_")[1];

    await i.reply({ content: "⏳ Menyiapkan pembayaran...", ephemeral: true });

    const base = 1000;
    const unique = Math.floor(100 + Math.random() * 900);
    const total = base + unique;

    const thread = await i.channel.threads.create({
      name: `payment-${i.user.username}`,
      type: ChannelType.PrivateThread,
      invitable: false,
    });

    await thread.members.add(i.user.id);

    const orderId = createOrder(serverId, total, thread, ORDERS);

    const cancelBtn = new ButtonBuilder()
      .setCustomId(`cancel_${orderId}`)
      .setLabel("❌ Batalkan")
      .setStyle(ButtonStyle.Danger);

    await thread.send({
      content:
        `💳 **PEMBAYARAN SERVER**\n\n` +
        `Server ID: **${serverId}**\n` +
        `Nominal: **Rp${total}**`,
      components: [new ActionRowBuilder().addComponents(cancelBtn)],
      files: [{ attachment: "./assets/image.png", name: "qris.png" }],
    });

    return i.editReply({ content: `➡️ Lanjutkan di ${thread}` });
  }
}

module.exports = { handleButton };
