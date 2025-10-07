import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {db} from './db.js';
import session from 'express-session';


dotenv.config();


  

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true
  }));
  

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


// Serve register.html
app.get('/new', (req, res) => {
    const success = req.session.success;
    const error = req.session.error;
  
    // Clear messages after showing once
    req.session.success = null;
    req.session.error = null;
  
    res.render('register', { success, error });
  });

// Handle form submission
app.post('/new', (req, res) => {
    const { firstname, lastname, dob, username, password } = req.body;
  
    if (!firstname || !lastname || !dob || !username || !password) {
      req.session.error = '❌ Missing required fields';
      return res.redirect('/new');
    }
  
    const query = `
      INSERT INTO users (firstname, lastname, dob, username, password)
      VALUES (?, ?, ?, ?, ?)
    `;
  
    db.query(query, [firstname, lastname, dob, username, password], (err, result) => {
      if (err) {
        console.error('❌ Insert error:', err);
        req.session.error = '❌ Registration failed';
        return res.redirect('/new');
      }
  
      req.session.success = '✅ User registered successfully!';
      res.redirect('/new');
    });
  });
  app.get('/', (req, res) => {
    res.render('landing');
  });

// Optional: View all users
app.get('/', (req, res) => {
  db.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    res.json(results);
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
// Serve login.html
app.get('/login', (req, res) => {
    const error = req.session.error;
    req.session.error = null; // ✅ Clear after showing once
    res.render('login', { error });
  });
  
  // Handle login form
  app.post('/login', (req, res) => {
    const { username, password } = req.body;
  
    const query = `SELECT * FROM users WHERE username = ? AND password = ?`;
  
    db.query(query, [username, password], (err, results) => {
      if (err) {
        console.error('❌ Login error:', err);
        req.session.error = 'Server error';
        return res.redirect('/login');
      }
  
      if (results.length > 0) {
        res.send(`<h2 style="text-align:center;">✅ Welcome, ${results[0].firstname}!</h2>`);
      } else {
        req.session.error = '❌ Incorrect username or password';
        res.redirect('/login');
      }
    });
  });