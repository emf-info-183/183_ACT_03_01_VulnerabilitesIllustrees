import "dotenv/config";
import express from "express";
import bodyParser from "body-parser";
import session from "express-session";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";
import ErrorController from "./Controllers/ErrorController.js";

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
app.use(ErrorController.notFound);

// Journalise le port HTTP lorsque le serveur commence à écouter.
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
