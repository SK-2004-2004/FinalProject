const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.resolve(__dirname, 'hospitals.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Create table if not exists
    db.run(`CREATE TABLE IF NOT EXISTS hospitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      distance TEXT,
      status TEXT,
      waitTime TEXT
    )`, (err) => {
      if (err) {
        console.error('Error creating table', err.message);
      } else {
        seedDatabase();
      }
    });

    db.run(`CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hospital_name TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) console.error('Error creating notifications table', err.message);
    });
  }
});

// Seed function
const seedDatabase = () => {
  const initialHospitals = [
    { name: "Apollo Speciality Hospitals", distance: "2.1 km", status: "Ready", waitTime: "10 mins" },
    { name: "Meenakshi Mission Hospital & Research Centre", distance: "4.5 km", status: "Ready", waitTime: "5 mins" },
    { name: "Vadamalayan Hospitals Pvt Ltd", distance: "3.2 km", status: "Ready", waitTime: "15 mins" },
    { name: "Arun Hospital Pvt Ltd", distance: "5.8 km", status: "Ready", waitTime: "20 mins" },
    { name: "Iniya Multispeciality Hospital", distance: "1.5 km", status: "Ready", waitTime: "2 mins" },
    { name: "Easvara Hospital", distance: "6.3 km", status: "Ready", waitTime: "25 mins" },
    { name: "Guru Multispeciality Hospital", distance: "2.8 km", status: "Ready", waitTime: "12 mins" },
    { name: "D C Care Speciality Hospital", distance: "4.0 km", status: "Ready", waitTime: "18 mins" },
    { name: "Aroma Multi Speciality Hospital", distance: "7.1 km", status: "Ready", waitTime: "8 mins" },
    { name: "Lakshmana Multispeciality Hospital", distance: "3.5 km", status: "Ready", waitTime: "14 mins" },
    { name: "Raks Hospitals Pvt Ltd", distance: "8.2 km", status: "Ready", waitTime: "30 mins" },
    { name: "Vikram Multispeciality Hospital", distance: "5.0 km", status: "Ready", waitTime: "22 mins" },
    { name: "Devadoss Multi Speciality Hospital", distance: "4.8 km", status: "Ready", waitTime: "6 mins" },
    { name: "Thembavani Hospital", distance: "9.5 km", status: "Ready", waitTime: "35 mins" },
    { name: "NTC Gastro & Multispeciality Hospital", distance: "2.9 km", status: "Ready", waitTime: "11 mins" }
  ];

  // Check if we need to seed
  db.get("SELECT COUNT(*) as count FROM hospitals", (err, row) => {
    if (err) {
      console.error(err.message);
      return;
    }
    
    if (row.count === 0) {
      console.log('Seeding database with initial hospitals...');
      const stmt = db.prepare("INSERT OR IGNORE INTO hospitals (name, distance, status, waitTime) VALUES (?, ?, ?, ?)");
      
      initialHospitals.forEach(h => {
        stmt.run(h.name, h.distance, h.status, h.waitTime);
      });
      
      stmt.finalize();
      console.log('Database seeded successfully.');
    }
  });
};

// API Endpoints

// Root endpoint
app.get('/', (req, res) => {
  res.json({ status: "EVPS Backend API is running successfully!" });
});

// Get all hospitals
app.get('/api/hospitals', (req, res) => {
  db.all("SELECT * FROM hospitals ORDER BY CAST(distance AS DECIMAL)", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Notify hospital
app.post('/api/hospitals/notify', (req, res) => {
  const { hospitalName } = req.body;
  if (!hospitalName) {
    return res.status(400).json({ error: 'hospitalName is required' });
  }

  // Insert into notifications table
  const sql = `INSERT INTO notifications (hospital_name, timestamp) VALUES (?, datetime('now', 'localtime'))`;
  db.run(sql, [hospitalName], function(err) {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ error: err.message });
    }
    
    // Also update the hospital status to 'Alerted'
    db.run(`UPDATE hospitals SET status = 'Alerted' WHERE name = ?`, [hospitalName], (updateErr) => {
      if (updateErr) console.error("Error updating status:", updateErr);
    });

    res.json({ 
      success: true, 
      id: this.lastID, 
      hospital: hospitalName,
      message: `Notification sent to ${hospitalName}` 
    });
  });
});

// Get all notifications
app.get('/api/notifications', (req, res) => {
  db.all("SELECT * FROM notifications ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
