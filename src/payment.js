const { EmbedBuilder } = require("discord.js");

/**
 * Ambil nominal dari teks notifikasi
 * Contoh yang didukung:
 * - Rp 1.919
 * - Rp1919
 * - Pembayaran QRIS Rp 1.822
 */
function extractAmount(text) {
  const match = text.match(/rp\s*([\d.]+)/i);
  if (!match) return null;
  return Number(match[1].replace(/\./g, ""));
}

/**
 * Register listener pembayaran
 * @param {Client} client
 * @param {string} PAYMENT_CHANNEL_ID
 * @param {Map} ORDERS
 */
function registerPaymentListener(client, PAYMENT_CHANNEL_ID, ORDERS) {
  client.on("messageCreate", async (message) => {
    // 1️⃣ hanya channel pembayaran
    if (message.channel.id !== PAYMENT_CHANNEL_ID) return;

    // 2️⃣ hanya pesan BOT (notif dari bot/topup)
    if (!message.author.bot) return;

    // 3️⃣ gabungkan text + embed
    let text = message.content || "";

    if (message.embeds.length) {
      for (const embed of message.embeds) {
        if (embed.title) text += " " + embed.title;
        if (embed.description) text += " " + embed.description;

        if (embed.fields) {
          for (const f of embed.fields) {
            text += ` ${f.name} ${f.value}`;
          }
        }
      }
    }

    if (!text) return;

    console.log("📨 RAW PAYMENT TEXT:", text);

    // 4️⃣ ambil nominal
    const amount = extractAmount(text);
    if (!amount) return;

    console.log("📥 Deteksi pembayaran:", amount);

    // 5️⃣ cari order pending dengan nominal sama
    const order = [...ORDERS.values()].find(
      (o) => o.status === "pending" && o.amount === amount
    );

    if (!order) {
      console.log("❌ Tidak ada order cocok untuk", amount);
      return;
    }

    // 6️⃣ tandai lunas
    order.status = "paid";
    console.log("✅ PAYMENT TERKONFIRMASI:", order);

    // 7️⃣ kirim pesan sukses ke thread
    try {
      await order.thread.send({
        embeds: [
          new EmbedBuilder()
            .setTitle("✅ Pembayaran Berhasil")
            .setColor(0x2ecc71)
            .setDescription(
              `Server ID: **${order.serverId}**\n` +
              `Nominal: **Rp${order.amount}**\n` +
              `Status: **AKTIF**`
            )
            .setTimestamp(),
        ],
      });

      // 8️⃣ hapus thread otomatis (2 menit)
      setTimeout(async () => {
        try {
          await order.thread.delete("Payment selesai");
          console.log("🧹 Thread dihapus (paid)");
        } catch (err) {
          console.log("❌ Gagal hapus thread:", err.message);
        }
      }, 2 * 60 * 1000);

    } catch (err) {
      console.log("❌ Error kirim pesan sukses:", err.message);
    }

    // 9️⃣ react di notif pembayaran (opsional)
    try {
      await message.react("✅");
    } catch {}
  });
}

module.exports = { registerPaymentListener };
