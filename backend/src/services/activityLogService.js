const db = require('../config/db');

/**
 * Creates an activity log entry in the database.
 * @param {number} leadId - The ID of the lead.
 * @param {number|null} userId - The ID of the user performing the action.
 * @param {string} action - The action type (e.g. 'Lead Created', 'Status Changed').
 * @param {string} description - Details about the action.
 */
const createActivityLog = async (leadId, userId, action, description) => {
  try {
    await db.query(
      `INSERT INTO activity_logs (lead_id, user_id, action, description) 
       VALUES ($1, $2, $3, $4)`,
      [leadId, userId, action, description]
    );
  } catch (err) {
    console.error('Failed to write activity log:', err);
    // We don't throw the error up, as logging failure shouldn't abort major actions
  }
};

module.exports = {
  createActivityLog
};
