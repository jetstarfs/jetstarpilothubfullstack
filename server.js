const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// Serve individual files directly
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/main.js', (req, res) => res.sendFile(path.join(__dirname, 'main.js')));
app.get('/styles.css', (req, res) => res.sendFile(path.join(__dirname, 'styles.css')));
app.get('/logo.png', (req, res) => res.sendFile(path.join(__dirname, 'logo.png')));
app.get('/icon.jpg', (req, res) => res.sendFile(path.join(__dirname, 'icon.jpg')));

const PILOTS_FILE = path.join(__dirname, 'pilots.json');
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'jetstarAdmin123';

function readPilots() {
  if (!fs.existsSync(PILOTS_FILE)) fs.writeFileSync(PILOTS_FILE, '{}');
  return JSON.parse(fs.readFileSync(PILOTS_FILE, 'utf8'));
}
function writePilots(data) {
  fs.writeFileSync(PILOTS_FILE, JSON.stringify(data, null, 2));
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const pilots = readPilots();

  if (username === ADMIN_USER && password === ADMIN_PASS)
    return res.json({ success: true, isAdmin: true, name: "Administrator", schedule: [] });

  if (pilots[username] && pilots[username].password === password)
    return res.json({ success: true, isAdmin: false, name: pilots[username].name, schedule: pilots[username].schedule });

  res.json({ success: false });
});

app.post('/api/pilot', (req, res) => {
  const { adminKey, id, name, password, schedule } = req.body;

  if (adminKey !== ADMIN_PASS)
    return res.json({ success: false });

  const pilots = readPilots();
  pilots[id] = { name, password, schedule };
  writePilots(pilots);

  res.json({ success: true });
});

app.listen(3000, () => console.log("Running on http://localhost:3000"));
