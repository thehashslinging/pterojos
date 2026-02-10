async function handleCancel(i, ORDERS) {
  const orderId = i.customId.split("_")[1];
  const order = ORDERS.get(orderId);

  if (!order || order.status !== "pending") {
    return i.reply({ content: "⚠️ Order tidak aktif", ephemeral: true });
  }

  order.status = "cancelled";

  await i.reply({ content: "❌ Pembayaran dibatalkan", ephemeral: true });

  try {
    await order.thread.send("❌ Pembayaran dibatalkan");
    await order.thread.delete();
  } catch {}
}

module.exports = { handleCancel };
