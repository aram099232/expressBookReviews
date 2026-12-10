const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Task 1: Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.status(200).json({ books: books });
});

// Task 10: Get all books using Async-Await or Promise
public_users.get('/async', async function (req, res) {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books", error: err.message });
  }
});

// Task 2: Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).json(book);
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// Task 11: Get book details based on ISBN using Async-Await or Promise
public_users.get('/async/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then(response => res.status(200).json(response.data))
    .catch(err => res.status(404).json({ message: "Error retrieving book by ISBN", error: err.message }));
});

// Task 3: Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  const booksByAuthor = [];

  for (const key in books) {
    if (books[key].author === author) {
      booksByAuthor.push({
        isbn: key,
        title: books[key].title,
        reviews: books[key].reviews
      });
    }
  }

  if (booksByAuthor.length > 0) {
    return res.status(200).json({ booksbyauthor: booksByAuthor });
  }
  return res.status(404).json({ message: `No books found by author ${author}` });
});

// Task 12: Get book details based on author using Async-Await or Promise
public_users.get('/async/author/:author', async function (req, res) {
  const author = encodeURIComponent(req.params.author);
  try {
    const response = await axios.get(`${BASE_URL}/author/${author}`);
    return res.status(200).json(response.data);
  } catch (err) {
    return res.status(404).json({ message: "Error retrieving books by author", error: err.message });
  }
});

// Task 4: Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  const booksByTitle = [];

  for (const key in books) {
    if (books[key].title === title) {
      booksByTitle.push({
        author: books[key].author,
        title: books[key].title,
        reviews: books[key].reviews
      });
    }
  }

  if (booksByTitle.length > 0) {
    return res.status(200).json({ booksbytitle: booksByTitle });
  }
  return res.status(404).json({ message: `No books found with title ${title}` });
});

// Task 13: Get all books based on title using Async-Await or Promise
public_users.get('/async/title/:title', function (req, res) {
  const title = encodeURIComponent(req.params.title);
  axios.get(`${BASE_URL}/title/${title}`)
    .then(response => res.status(200).json(response.data))
    .catch(err => res.status(404).json({ message: "Error retrieving books by title", error: err.message }));
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).json(book.reviews);
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const userExists = users.some((user) => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "Username already exists" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registred. Now you can login" });
});

module.exports.general = public_users;
