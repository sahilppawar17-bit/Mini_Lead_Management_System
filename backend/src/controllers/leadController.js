const db = require('../config/db');
const { assignLeadRoundRobin } = require('../services/assignmentService');
const { createActivityLog } = require('../services/activityLogService');

// Create Lead
exports.createLead = async (req, res, next) => {
  try {
    const { name, email, phone, source, status, notes } = req.body;

    if (!name || !source) {
      return res.status(400).json({ success: false, message: 'Name and source are required' });
    }

    // Role check: Admin or Manager can create. Agent cannot create leads (based on requirements).
    if (req.user.role === 'Agent') {
      return res.status(403).json({ success: false, message: 'Agents are not authorized to create leads' });
    }

    // Insert lead
    const result = await db.query(
      `INSERT INTO leads (name, email, phone, source, status, notes) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [name, email || null, phone || null, source, status || 'New', notes || null]
    );

    const lead = result.rows[0];

    // Create activity log for lead creation
    await createActivityLog(lead.id, req.user.id, 'Lead Created', `Lead created by ${req.user.name}`);

    // Auto assignment
    const assignedAgent = await assignLeadRoundRobin(lead.id, req.user.id);
    
    // Fetch updated lead to return
    const updatedLeadResult = await db.query(
      `SELECT l.*, u.name as agent_name 
       FROM leads l 
       LEFT JOIN users u ON l.assigned_to = u.id 
       WHERE l.id = $1`,
      [lead.id]
    );

    res.status(201).json({
      success: true,
      data: updatedLeadResult.rows[0],
      assignedAgent: assignedAgent ? { id: assignedAgent.id, name: assignedAgent.name } : null
    });
  } catch (err) {
    next(err);
  }
};

// Get Leads (Listing with search, filters, sorting, and pagination)
exports.getLeads = async (req, res, next) => {
  try {
    const { page, limit, search, status, source, sortBy, order } = req.query;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    // Allowed sorting fields to prevent SQL injection
    const allowedSortFields = ['id', 'name', 'email', 'status', 'source', 'created_at', 'updated_at'];
    const validatedSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const validatedOrder = order && order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    let queryText = `
      SELECT l.*, u.name as agent_name 
      FROM leads l 
      LEFT JOIN users u ON l.assigned_to = u.id 
      WHERE 1=1
    `;
    let countQueryText = `SELECT COUNT(*) FROM leads l WHERE 1=1`;

    const queryParams = [];
    const countParams = [];

    // Role-based scoping: Agent can only see their assigned leads
    if (req.user.role === 'Agent') {
      const agentFilter = ` AND l.assigned_to = $${queryParams.length + 1}`;
      queryText += agentFilter;
      queryParams.push(req.user.id);

      const countAgentFilter = ` AND l.assigned_to = $${countParams.length + 1}`;
      countQueryText += countAgentFilter;
      countParams.push(req.user.id);
    }

    // Filter by status
    if (status) {
      const statusFilter = ` AND l.status = $${queryParams.length + 1}`;
      queryText += statusFilter;
      queryParams.push(status);

      const countStatusFilter = ` AND l.status = $${countParams.length + 1}`;
      countQueryText += countStatusFilter;
      countParams.push(status);
    }

    // Filter by source
    if (source) {
      const sourceFilter = ` AND l.source = $${queryParams.length + 1}`;
      queryText += sourceFilter;
      queryParams.push(source);

      const countSourceFilter = ` AND l.source = $${countParams.length + 1}`;
      countQueryText += countSourceFilter;
      countParams.push(source);
    }

    // Search query (matches name, email, phone, notes)
    if (search) {
      const searchPattern = `%${search}%`;
      
      const searchParamIndex = queryParams.length + 1;
      queryText += ` AND (l.name ILIKE $${searchParamIndex} OR l.email ILIKE $${searchParamIndex} OR l.phone ILIKE $${searchParamIndex} OR l.notes ILIKE $${searchParamIndex})`;
      queryParams.push(searchPattern);

      const countSearchParamIndex = countParams.length + 1;
      countQueryText += ` AND (l.name ILIKE $${countSearchParamIndex} OR l.email ILIKE $${countSearchParamIndex} OR l.phone ILIKE $${countSearchParamIndex} OR l.notes ILIKE $${countSearchParamIndex})`;
      countParams.push(searchPattern);
    }

    // Get Total Count
    const countResult = await db.query(countQueryText, countParams);
    const totalItems = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalItems / limitNum);

    // Apply Sorting
    queryText += ` ORDER BY l.${validatedSortBy} ${validatedOrder}`;

    // Apply Pagination
    queryText += ` LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
    queryParams.push(limitNum, offset);

    // Fetch leads
    const leadsResult = await db.query(queryText, queryParams);

    res.status(200).json({
      success: true,
      data: leadsResult.rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages
      }
    });
  } catch (err) {
    next(err);
  }
};

// Get Lead by ID (with activity logs)
exports.getLeadById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Fetch lead details
    const leadResult = await db.query(
      `SELECT l.*, u.name as agent_name 
       FROM leads l 
       LEFT JOIN users u ON l.assigned_to = u.id 
       WHERE l.id = $1`,
      [id]
    );

    if (leadResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const lead = leadResult.rows[0];

    // Authorization check: Agents can only view their own leads
    if (req.user.role === 'Agent' && lead.assigned_to !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to view this lead' });
    }

    // Fetch activity logs for this lead
    const logsResult = await db.query(
      `SELECT al.*, u.name as user_name 
       FROM activity_logs al 
       LEFT JOIN users u ON al.user_id = u.id 
       WHERE al.lead_id = $1 
       ORDER BY al.created_at DESC`,
      [id]
    );

    res.status(200).json({
      success: true,
      data: {
        ...lead,
        logs: logsResult.rows
      }
    });
  } catch (err) {
    next(err);
  }
};

// Update Lead
exports.updateLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone, source, status, assigned_to, notes } = req.body;

    // Fetch existing lead
    const leadResult = await db.query('SELECT * FROM leads WHERE id = $1', [id]);
    if (leadResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const existingLead = leadResult.rows[0];

    // Role-based restrictions:
    // Agents can only update assigned leads, and only modify status and notes.
    if (req.user.role === 'Agent') {
      if (existingLead.assigned_to !== req.user.id) {
        return res.status(403).json({ success: false, message: 'You can only update leads assigned to you' });
      }

      // Check if status changed
      if (status && status !== existingLead.status) {
        await db.query(
          `UPDATE leads SET status = $1, notes = COALESCE($2, notes), updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
          [status, notes || null, id]
        );
        await createActivityLog(
          id, 
          req.user.id, 
          'Status Changed', 
          `Status updated from '${existingLead.status}' to '${status}' by Agent ${req.user.name}`
        );
      } else if (notes && notes !== existingLead.notes) {
        await db.query(
          `UPDATE leads SET notes = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
          [notes, id]
        );
        await createActivityLog(
          id,
          req.user.id,
          'Lead Updated',
          `Notes updated by Agent ${req.user.name}`
        );
      }
    } else {
      // Admin/Manager can update anything
      // 1. Identify what is changing to log appropriately
      let descriptionParts = [];
      
      if (status && status !== existingLead.status) {
        await createActivityLog(
          id,
          req.user.id,
          'Status Changed',
          `Status updated from '${existingLead.status}' to '${status}'`
        );
      }

      if (assigned_to !== undefined && assigned_to !== existingLead.assigned_to) {
        if (assigned_to === null) {
          await createActivityLog(
            id,
            req.user.id,
            'Lead Assigned',
            'Lead unassigned'
          );
        } else {
          const agentRes = await db.query('SELECT name FROM users WHERE id = $1 AND role = \'Agent\'', [assigned_to]);
          if (agentRes.rows.length > 0) {
            await createActivityLog(
              id,
              req.user.id,
              'Lead Assigned',
              `Lead reassigned to agent ${agentRes.rows[0].name}`
            );
          }
        }
      }

      // Perform full update
      await db.query(
        `UPDATE leads 
         SET name = $1, email = $2, phone = $3, source = $4, status = $5, assigned_to = $6, notes = $7, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $8`,
        [
          name !== undefined ? name : existingLead.name,
          email !== undefined ? email : existingLead.email,
          phone !== undefined ? phone : existingLead.phone,
          source !== undefined ? source : existingLead.source,
          status !== undefined ? status : existingLead.status,
          assigned_to !== undefined ? assigned_to : existingLead.assigned_to,
          notes !== undefined ? notes : existingLead.notes,
          id
        ]
      );

      await createActivityLog(
        id,
        req.user.id,
        'Lead Updated',
        'Lead details updated'
      );
    }

    // Fetch updated lead
    const updatedResult = await db.query(
      `SELECT l.*, u.name as agent_name 
       FROM leads l 
       LEFT JOIN users u ON l.assigned_to = u.id 
       WHERE l.id = $1`,
      [id]
    );

    res.status(200).json({
      success: true,
      data: updatedResult.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

// Delete Lead
exports.deleteLead = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Role check: Only Admin and Manager can delete
    if (req.user.role === 'Agent') {
      return res.status(403).json({ success: false, message: 'Agents are not authorized to delete leads' });
    }

    const checkRes = await db.query('SELECT name FROM leads WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    await db.query('DELETE FROM leads WHERE id = $1', [id]);

    res.status(200).json({
      success: true,
      message: `Lead '${checkRes.rows[0].name}' deleted successfully`
    });
  } catch (err) {
    next(err);
  }
};

// Dashboard Stats Summary
exports.getDashboardStats = async (req, res, next) => {
  try {
    let totalQuery = `SELECT COUNT(*) FROM leads`;
    let statusQuery = `SELECT status, COUNT(*) FROM leads GROUP BY status`;
    let assignedQuery = `SELECT COUNT(*) FROM leads WHERE assigned_to IS NOT NULL`;
    const params = [];

    // Filter by assigned agent if the requester is an Agent
    if (req.user.role === 'Agent') {
      totalQuery += ` WHERE assigned_to = $1`;
      statusQuery = `SELECT status, COUNT(*) FROM leads WHERE assigned_to = $1 GROUP BY status`;
      assignedQuery += ` AND assigned_to = $1`;
      params.push(req.user.id);
    }

    const totalRes = await db.query(totalQuery, params);
    const statusRes = await db.query(statusQuery, params);
    const assignedRes = await db.query(assignedQuery, params);

    // Format stats response
    const statusCounts = {};
    statusRes.rows.forEach(row => {
      statusCounts[row.status] = parseInt(row.count);
    });

    res.status(200).json({
      success: true,
      data: {
        totalLeads: parseInt(totalRes.rows[0].count),
        assignedLeads: parseInt(assignedRes.rows[0].count),
        leadsByStatus: statusCounts
      }
    });
  } catch (err) {
    next(err);
  }
};
