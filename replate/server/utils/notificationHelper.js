const Notification = require('../models/Notification');

/**
 * Creates a notification in the DB and emits it via Socket.IO.
 *
 * @param {object} io         - Socket.IO server instance
 * @param {object} data       - Notification fields
 */
const createNotification = async (io, data) => {
  const notification = await Notification.create(data);

  // Emit to the specific recipient's room
  if (io) {
    io.to(data.recipient.toString()).emit('notification', notification);
  }

  return notification;
};

module.exports = { createNotification };
