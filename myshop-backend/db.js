const mysql = require("mysql");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "IUGB", // Your MySQL password
  database: ""      // We switch databases dynamically
});

db.connect((err) => {
  if (err) {
    console.log("MySQL connection error:", err);
    return;
  }
  console.log("Connected to MySQL successfully!");
});

module.exports = db;
