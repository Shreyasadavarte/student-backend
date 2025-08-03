const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// MySQL connection
const db = mysql.createConnection({
    host: '10.9.0.1',
    user: 'king',
    password: 'king@123',
    database: 'luna1'
});

db.connect(err => {
    if (err) {
        console.error('MySQL connection failed:', err);
        process.exit(1);
    }
    console.log('Connected to MySQL database');

    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS TEACHER (
            id INT AUTO_INCREMENT PRIMARY KEY,
            date DATE,
            teacher_name VARCHAR(100),
            period VARCHAR(50),
            subject VARCHAR(50),
            classwork TEXT,
            homework TEXT,
            file_paths TEXT
        )
    `;
    db.query(createTableQuery, err => {
        if (err) console.error('Failed to create TEACHER table:', err);
        else console.log('Table "TEACHER" is ready');
    });
});

// Multer storage setup
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage });

// Save new log
app.post('/save-log', upload.array('files', 5), (req, res) => {
    const { date, teacher_name, period, subject, classwork, homework } = req.body;

    if (!date || !teacher_name || !period || !subject) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const filePaths = req.files && req.files.length > 0
        ? req.files.map(file => file.filename).join(',')
        : null;

    const query = `
        INSERT INTO TEACHER (date, teacher_name, period, subject, classwork, homework, file_paths)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(query, [date, teacher_name, period, subject, classwork || '', homework || '', filePaths], (err) => {
        if (err) return res.status(500).json({ error: err.sqlMessage || 'Failed to save teacher log' });
        res.json({ message: 'Teacher log saved successfully!' });
    });
});

// Update log
app.post('/update-log/:id', upload.array('files', 5), (req, res) => {
    const { id } = req.params;
    const { date, teacher_name, period, subject, classwork, homework } = req.body;

    const filePaths = req.files && req.files.length > 0
        ? req.files.map(file => file.filename).join(',')
        : null;

    const query = `
        UPDATE TEACHER
        SET date = ?, teacher_name = ?, period = ?, subject = ?, classwork = ?, homework = ?, file_paths = IFNULL(?, file_paths)
        WHERE id = ?
    `;

    db.query(query, [date, teacher_name, period, subject, classwork || '', homework || '', filePaths, id], (err) => {
        if (err) return res.status(500).json({ error: err.sqlMessage || 'Failed to update teacher log' });
        res.json({ message: 'Teacher log updated successfully!' });
    });
});

// Delete log
app.delete('/delete-log/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM TEACHER WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.sqlMessage || 'Failed to delete log' });
        res.json({ message: 'Log deleted successfully!' });
    });
});

// Get single log
app.get('/log/:id', (req, res) => {
    const { id } = req.params;
    db.query('SELECT * FROM TEACHER WHERE id = ?', [id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ error: 'Log not found' });
        res.json(results[0]);
    });
});

// Get all logs
app.get('/files', (req, res) => {
    db.query('SELECT *, DATE_FORMAT(date, "%d/%m/%Y") AS date FROM TEACHER ORDER BY id DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.sqlMessage || 'Failed to fetch files' });
        res.json(results);
    });
});


// Serve uploaded files
app.use('/uploads', express.static('uploads'));


app.listen(3000, () => {
    console.log('API running on http://localhost:3000');
});
