const { handleButton } = require("./button");
const { handleModal } = require("./modal");
const { handleCancel } = require("./cancel");

async function handleInteraction(i, client, ORDERS) {
  if (i.isButton()) {
    if (i.customId.startsWith("cancel_")) {
      return handleCancel(i, ORDERS);
    }
    return handleButton(i, client, ORDERS);
  }

  if (i.isModalSubmit()) {
    return handleModal(i, ORDERS);
  }
}

module.exports = { handleInteraction };
