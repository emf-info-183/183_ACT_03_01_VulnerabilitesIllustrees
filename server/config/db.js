const mysql = require("mysql2");

console.log("DB Host:", process.env.DB_HOST);
console.log("DB User:", process.env.DB_USER);
console.log("DB Password:", process.env.DB_PASSWORD);
console.log("DB Name:", process.env.DB_NAME);

const connection = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "freshcart",
    charset: "utf8mb4",
});

connection.connect((err) => {
    if (err) {
        console.error("DB connection error", err);
    } else {
        console.log("Connected to MySQL");
    }
});

module.exports = connection;
