const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
    host: '10.9.0.1',
    user: 'king',
    password: 'king@123',
    database: 'luna1'
});

db.connect(err => {
    if (err) throw err;
    console.log('✅ Connected to MySQL database');
});

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer config
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Upload and match ADMN_NUM
app.post('/upload-file', upload.array('files'), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploadedFiles = [];

    req.files.forEach(file => {
        const fileBaseName = file.originalname.split('.')[0]; // file name without extension
        const fileUrl = `/uploads/${file.filename}`;

        // Match with ADMN_NUM
        db.query('SELECT * FROM students WHERE ADMN_NUM = ?', [fileBaseName], (err, rows) => {
            if (err) return console.error(err);

            if (rows.length > 0) {
                // Update the DB with file path
                db.query(
                    'UPDATE students SET DOCUMENT_PATH = ? WHERE ADMN_NUM = ?',
                    [fileUrl, fileBaseName],
                    (err2) => {
                        if (err2) console.error(err2);
                    }
                );

                uploadedFiles.push({
                    originalName: file.originalname,
                    matchedAdmn: fileBaseName,
                    url: fileUrl
                });
            }
        });
    });

    res.json({ 
        message: 'Files processed. DB updated where matches found.',
        files: uploadedFiles
    });
});

// Get students list
app.get('/students', (req, res) => {
    db.query('SELECT STU_ID, ADMN_NUM, STU_NAME, DOCUMENT_PATH FROM students', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Delete file and clear DB
app.delete('/delete-file/:id', (req, res) => {
    const stuId = req.params.id;

    db.query('SELECT DOCUMENT_PATH FROM students WHERE STU_ID = ?', [stuId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        if (rows.length === 0 || !rows[0].DOCUMENT_PATH) {
            return res.status(404).json({ error: 'No document found for this student.' });
        }

        const filePath = path.join(__dirname, rows[0].DOCUMENT_PATH);
        
        fs.unlink(filePath, (err2) => {
            if (err2) console.warn('File missing:', filePath);

            db.query('UPDATE students SET DOCUMENT_PATH = NULL WHERE STU_ID = ?', [stuId], (err3) => {
                if (err3) return res.status(500).json({ error: err3.message });
                res.json({ message: 'File deleted successfully!' });
            });
        });
    });
});

app.listen(3000, () => console.log('✅ API running on http://localhost:3000'));
