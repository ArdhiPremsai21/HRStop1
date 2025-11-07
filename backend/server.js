require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- Server Status and Stats ---

app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'HRStop MySQL backend is running.' });
});

app.get('/api/stats', async (req, res) => {
    try {
        const endpoints = [
            'assets', 'employees', 'leave_requests', 'leave_policies', 
            'leave_balances', 'company_events', 'compoff_requests',
            'workflows', 'job_openings', 'candidates'
        ];
        const promises = endpoints.map(endpoint => 
            db.query(`SELECT COUNT(*) as count FROM ${endpoint}`).then(([rows]) => ({ [endpoint]: rows[0].count }))
        );
        const results = await Promise.all(promises);
        const stats = Object.assign({}, ...results);
        res.json(stats);
    } catch (err) {
        console.error('Error fetching stats:', err);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});


// --- Generic GET All Route Factory ---
const createGetAllRoute = (tableName) => {
    return async (req, res) => {
        try {
            const [rows] = await db.query(`SELECT * FROM ${tableName}`);
            // Handle boolean/JSON parsing if needed from DB representation
            if (tableName === 'compoff_requests') {
                 rows.forEach(row => {
                    row.isHalfDay = !!row.isHalfDay;
                });
            }
            res.json(rows);
        } catch (err) {
            console.error(`Error fetching from ${tableName}:`, err);
            res.status(500).json({ error: `Failed to fetch data from ${tableName}` });
        }
    };
};

// --- GET Routes to fetch initial data ---

app.get('/api/employees', createGetAllRoute('employees'));
app.get('/api/leave-requests', createGetAllRoute('leave_requests'));
app.get('/api/leave-policies', createGetAllRoute('leave_policies'));
app.get('/api/leave-balances', createGetAllRoute('leave_balances'));
app.get('/api/company-events', createGetAllRoute('company_events'));
app.get('/api/compoff-requests', createGetAllRoute('compoff_requests'));
app.get('/api/workflows', createGetAllRoute('workflows'));
app.get('/api/job-openings', createGetAllRoute('job_openings'));
app.get('/api/candidates', createGetAllRoute('candidates'));


// --- Full CRUD Example for Assets ---

// READ all assets
app.get('/api/assets', createGetAllRoute('assets'));

// CREATE a new asset
app.post('/api/assets', async (req, res) => {
    try {
        const { name, model, serialNumber, purchaseDate, warrantyEndDate, status, assignedTo, condition, imageUrl } = req.body;
        const id = `asset-${crypto.randomUUID()}`;
        
        const sql = `INSERT INTO assets (id, name, model, serialNumber, purchaseDate, warrantyEndDate, status, assignedTo, \`condition\`, imageUrl) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        
        await db.query(sql, [id, name, model, serialNumber, purchaseDate, warrantyEndDate, status, assignedTo || null, condition, imageUrl]);
        
        const newAsset = { id, ...req.body };
        res.status(201).json(newAsset);

    } catch (err) {
        console.error('Error creating asset:', err);
        res.status(500).json({ error: 'Failed to create asset' });
    }
});

// UPDATE an existing asset
app.put('/api/assets/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, model, serialNumber, purchaseDate, warrantyEndDate, status, assignedTo, condition, imageUrl } = req.body;

        const sql = `UPDATE assets SET name = ?, model = ?, serialNumber = ?, purchaseDate = ?, warrantyEndDate = ?, status = ?, assignedTo = ?, \`condition\` = ?, imageUrl = ? WHERE id = ?`;

        const [result] = await db.query(sql, [name, model, serialNumber, purchaseDate, warrantyEndDate, status, assignedTo || null, condition, imageUrl, id]);

        if (result.affectedRows > 0) {
            res.json(req.body);
        } else {
            res.status(404).json({ message: 'Asset not found' });
        }
    } catch (err) {
        console.error('Error updating asset:', err);
        res.status(500).json({ error: 'Failed to update asset' });
    }
});


app.listen(PORT, () => {
  console.log(`Mock backend server is running on http://localhost:${PORT}`);
});