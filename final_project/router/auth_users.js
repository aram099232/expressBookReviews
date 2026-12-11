const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => users.some((u) => u.username === username);

const authenticatedUser = (username, password) =>
  users.some((u) => u.username === username && u.password === password);

// Login
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid username or password" });
  }
  const accessToken = jwt.sign({ username }, "access", { expiresIn: 60 * 60 });
  req.session.authorization = { accessToken, username };
  return res.status(200).json({ message: "Customer successfully logged in" });
});

// Add or modify a review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  const review = req.body.review || req.query.review;
  if (!book) return res.status(404).json({ message: "Book not found" });
  if (!review) return res.status(400).json({ message: "Review is required" });
  book.reviews[req.session.authorization.username] = review;
  return res.status(200).json({ message: "Review successfully added/modified", reviews: book.reviews });
});

// Delete own review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  const username = req.session.authorization.username;
  if (!book) return res.status(404).json({ message: "Book not found" });
  if (!book.reviews[username]) return res.status(404).json({ message: "No review found for this user" });
  delete book.reviews[username];
  return res.status(200).json({ message: `Review for ISBN ${req.params.isbn} by user deleted.` });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
