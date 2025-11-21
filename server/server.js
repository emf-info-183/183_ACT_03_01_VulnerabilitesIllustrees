const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");
const adminRoutes = require("./routes/admin");

const app = express();
const port = process.env.PORT || 3000;

// CORS ouvert pour simplifier les tests (et exposer la surface d'attaque)
app.use(cors({ origin: true, credentials: true }));

app.use(bodyParser.json());

// Session vulnérable : cookie sans HttpOnly/Secure/SameSite et secret faible
app.use(
    session({
        secret: "weak-secret",
        resave: false,
        saveUninitialized: true,
        cookie: {
            httpOnly: false,
            secure: false,
            sameSite: "lax",
        },
    })
);

// Pas de headers de sécurité (CSP/HSTS/XFO) pour illustrer la mauvaise config

// Routes API
app.use("/api", authRoutes);
app.use("/api", productRoutes);
app.use("/api", orderRoutes);
app.use("/api", adminRoutes);

// Fallback 404
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
