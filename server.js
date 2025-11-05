const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', 
  database: 'LIBRARY'
});

db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database.');
});

app.get('/book', (req, res) => {
  db.query('SELECT * FROM books', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.get('/book/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM books WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.length === 0) return res.status(404).send('Book not found');
    res.json(result[0]);
  });
});

app.post('/book', (req, res) => {
  const { names, author, published_date } = req.body;
  if (!names || !author || !published_date)
    return res.status(400).send('Missing book details');

  db.query(
    'INSERT INTO books (names, author, published_date) VALUES (?, ?, ?)',
    [names, author, published_date],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.status(201).send('Book added successfully');
    }
  );
});

app.put('/book/:id', (req, res) => {
  const { id } = req.params;
  const { names, author, published_date } = req.body;

  db.query(
    'UPDATE books SET names=?, author=?, published_date=? WHERE id=?',
    [names, author, published_date, id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      if (result.affectedRows === 0) return res.status(404).send('Book not found');
      res.send('Book updated successfully');
    }
  );
});

app.delete('/book/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM books WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.affectedRows === 0) return res.status(404).send('Book not found');
    res.send('Book deleted successfully');
  });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
