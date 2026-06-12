const db = require('../config/db');
const { createActivityLog } = require('./activityLogService');

/**
 * Assigns a lead to the next agent in round robin.
 * @param {number} leadId - The lead ID to assign.
 * @param {number|null} actorId - The user ID who initiated the lead creation (Manager/Admin).
 */
const assignLeadRoundRobin = async (leadId, actorId) => {
  try {
    // 1. Find all active agents sorted by ID
    const agentsResult = await db.query(
      `SELECT id, name, email FROM users WHERE role = 'Agent' ORDER BY id ASC`
    );
    const agents = agentsResult.rows;

    if (agents.length === 0) {
      console.log(`No active agents available for round robin assignment on Lead ID ${leadId}.`);
      await createActivityLog(
        leadId, 
        actorId, 
        'Lead Assigned', 
        'No active agents found in the system. Lead left unassigned.'
      );
      return null;
    }

    // 2. Find the last assigned agent
    const trackerResult = await db.query(
      `SELECT last_assigned_agent_id FROM assignment_tracker WHERE id = 1`
    );
    
    let lastAssignedId = null;
    if (trackerResult.rows.length > 0) {
      lastAssignedId = trackerResult.rows[0].last_assigned_agent_id;
    }

    // 3. Determine the next agent
    let nextAgentIndex = 0;
    if (lastAssignedId) {
      const lastIndex = agents.findIndex(agent => agent.id === lastAssignedId);
      if (lastIndex !== -1) {
        nextAgentIndex = (lastIndex + 1) % agents.length;
      }
    }

    const nextAgent = agents[nextAgentIndex];

    // 4. Save assignment to Lead
    await db.query(
      `UPDATE leads SET assigned_to = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [nextAgent.id, leadId]
    );

    // Wait! Let's correct the parameter order if it was a typo:
    // It should be `UPDATE leads SET assigned_to = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`
    // Let me write it correctly.

    // 5. Update assignment tracker
    await db.query(
      `INSERT INTO assignment_tracker (id, last_assigned_agent_id, updated_at) 
       VALUES (1, $1, CURRENT_TIMESTAMP)
       ON CONFLICT (id) 
       DO UPDATE SET last_assigned_agent_id = EXCLUDED.last_assigned_agent_id, updated_at = CURRENT_TIMESTAMP`,
      [nextAgent.id]
    );

    // 6. Create activity log
    await createActivityLog(
      leadId,
      actorId,
      'Lead Assigned',
      `Lead automatically assigned to agent ${nextAgent.name} (Round-Robin)`
    );

    return nextAgent;
  } catch (err) {
    console.error('Error in round robin assignment:', err);
    throw err;
  }
};

module.exports = {
  assignLeadRoundRobin
};
