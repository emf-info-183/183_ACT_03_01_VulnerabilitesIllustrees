const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// VULNERABILITY: Weak session secret (hardcoded)
app.use(session({
    secret: 'weak-secret-123',
    resave: false,
    saveUninitialized: true,
    cookie: { 
        secure: false, // VULNERABILITY: Not using HTTPS only
        httpOnly: false // VULNERABILITY: Cookie accessible via JavaScript (XSS)
    }
}));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Initialize database
const db = new sqlite3.Database('./food_ordering.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initDatabase();
    }
});

function initDatabase() {
    // Create tables
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        email TEXT,
        is_admin INTEGER DEFAULT 0
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        image_url TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        total REAL,
        status TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        price REAL,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER,
        user_id INTEGER,
        rating INTEGER,
        comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Insert sample data
    insertSampleData();
}

function insertSampleData() {
    // Check if data already exists
    db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
        if (err) {
            console.error('Error checking products:', err);
            return;
        }
        if (row && row.count === 0) {
            // Insert products
            const products = [
                ['Pizza Margherita', 'Pizza classique avec tomates et mozzarella', 12.50, '/images/pizza.jpg'],
                ['Burger Classique', 'Burger avec boeuf, salade, tomates', 10.00, '/images/burger.jpg'],
                ['Salade César', 'Salade fraîche avec poulet et parmesan', 9.50, '/images/salad.jpg'],
                ['Pâtes Carbonara', 'Pâtes crémeuses avec lardons', 11.00, '/images/pasta.jpg'],
                ['Sushi Mix', 'Assortiment de sushis variés', 15.00, '/images/sushi.jpg'],
                ['Tacos Poulet', 'Tacos avec poulet épicé', 8.50, '/images/tacos.jpg']
            ];

            const stmt = db.prepare("INSERT INTO products (name, description, price, image_url) VALUES (?, ?, ?, ?)");
            products.forEach(product => {
                stmt.run(product);
            });
            stmt.finalize();

            // Insert default admin user (VULNERABILITY: default credentials)
            // Password is just "admin123" without hashing
            db.run("INSERT INTO users (username, password, email, is_admin) VALUES (?, ?, ?, ?)",
                ['admin', 'admin123', 'admin@foodorder.com', 1]);

            // Insert default user
            db.run("INSERT INTO users (username, password, email, is_admin) VALUES (?, ?, ?, ?)",
                ['user', 'user123', 'user@foodorder.com', 0]);
        }
    });
}

// Routes

// Home page
app.get('/', (req, res) => {
    res.render('index', { user: req.session.user });
});

// Products page
app.get('/products', (req, res) => {
    db.all("SELECT * FROM products", (err, products) => {
        if (err) {
            res.status(500).send('Error loading products');
        } else {
            res.render('products', { products, user: req.session.user });
        }
    });
});

// VULNERABILITY: SQL Injection in search
app.get('/search', (req, res) => {
    const searchTerm = req.query.q;
    
    // INTENTIONALLY VULNERABLE: Direct string concatenation
    const query = `SELECT * FROM products WHERE name LIKE '%${searchTerm}%' OR description LIKE '%${searchTerm}%'`;
    
    db.all(query, (err, products) => {
        if (err) {
            res.status(500).send('Error searching products: ' + err.message);
        } else {
            res.render('products', { products, user: req.session.user, searchTerm });
        }
    });
});

// Product detail page with reviews
app.get('/product/:id', (req, res) => {
    const productId = req.params.id;
    
    // VULNERABILITY: No input validation - could be exploited
    db.get(`SELECT * FROM products WHERE id = ${productId}`, (err, product) => {
        if (err || !product) {
            res.status(404).send('Product not found');
        } else {
            // Get reviews for this product
            db.all(`SELECT r.*, u.username FROM reviews r 
                    JOIN users u ON r.user_id = u.id 
                    WHERE r.product_id = ${productId}`, 
                (err, reviews) => {
                    res.render('product-detail', { 
                        product, 
                        reviews: reviews || [], 
                        user: req.session.user 
                    });
            });
        }
    });
});

// VULNERABILITY: XSS in review submission (no sanitization)
app.post('/product/:id/review', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    const productId = req.params.id;
    const { rating, comment } = req.body;
    
    // INTENTIONALLY VULNERABLE: Storing unsanitized user input
    db.run("INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)",
        [productId, req.session.user.id, rating, comment],
        (err) => {
            if (err) {
                res.status(500).send('Error submitting review');
            } else {
                res.redirect(`/product/${productId}`);
            }
        }
    );
});

// Login page
app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// VULNERABILITY: No protection against brute force, SQL injection possible
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    // VULNERABILITY: SQL Injection in login
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    db.get(query, (err, user) => {
        if (err) {
            res.render('login', { error: 'Database error: ' + err.message });
        } else if (user) {
            req.session.user = user;
            res.redirect('/products');
        } else {
            res.render('login', { error: 'Invalid credentials' });
        }
    });
});

// Registration page
app.get('/register', (req, res) => {
    res.render('register', { error: null });
});

// VULNERABILITY: Password stored in plaintext
app.post('/register', (req, res) => {
    const { username, password, email } = req.body;
    
    db.run("INSERT INTO users (username, password, email) VALUES (?, ?, ?)",
        [username, password, email],
        (err) => {
            if (err) {
                res.render('register', { error: 'Username already exists' });
            } else {
                res.redirect('/login');
            }
        }
    );
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Cart page
app.get('/cart', (req, res) => {
    if (!req.session.cart) {
        req.session.cart = [];
    }
    res.render('cart', { cart: req.session.cart, user: req.session.user });
});

// Add to cart
app.post('/cart/add', (req, res) => {
    const { productId, quantity } = req.body;
    
    db.get("SELECT * FROM products WHERE id = ?", [productId], (err, product) => {
        if (product) {
            if (!req.session.cart) {
                req.session.cart = [];
            }
            
            const existingItem = req.session.cart.find(item => item.productId == productId);
            if (existingItem) {
                existingItem.quantity += parseInt(quantity);
            } else {
                req.session.cart.push({
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: parseInt(quantity)
                });
            }
        }
        res.redirect('/cart');
    });
});

// Remove from cart
app.post('/cart/remove', (req, res) => {
    const { productId } = req.body;
    if (req.session.cart) {
        req.session.cart = req.session.cart.filter(item => item.productId != productId);
    }
    res.redirect('/cart');
});

// VULNERABILITY: No CSRF protection on checkout
app.post('/checkout', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    if (!req.session.cart || req.session.cart.length === 0) {
        return res.redirect('/cart');
    }

    const total = req.session.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    db.run("INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)",
        [req.session.user.id, total, 'pending'],
        function(err) {
            if (err) {
                res.status(500).send('Error creating order');
            } else {
                const orderId = this.lastID;
                
                // Insert order items
                const stmt = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
                req.session.cart.forEach(item => {
                    stmt.run([orderId, item.productId, item.quantity, item.price]);
                });
                stmt.finalize();

                req.session.cart = [];
                res.redirect(`/order/${orderId}`);
            }
        }
    );
});

// VULNERABILITY: Insecure Direct Object Reference - no authorization check
app.get('/order/:id', (req, res) => {
    const orderId = req.params.id;
    
    // VULNERABILITY: Any user can view any order by changing the ID
    db.get(`SELECT o.*, u.username FROM orders o 
            JOIN users u ON o.user_id = u.id 
            WHERE o.id = ?`, [orderId], (err, order) => {
        if (err || !order) {
            res.status(404).send('Order not found');
        } else {
            db.all("SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?",
                [orderId], (err, items) => {
                    res.render('order-detail', { order, items, user: req.session.user });
            });
        }
    });
});

// Admin panel - VULNERABILITY: Weak authorization check
app.get('/admin', (req, res) => {
    // VULNERABILITY: Only checks if is_admin flag is set, could be manipulated
    if (!req.session.user || !req.session.user.is_admin) {
        return res.status(403).send('Access denied');
    }

    db.all("SELECT * FROM orders ORDER BY created_at DESC", (err, orders) => {
        db.all("SELECT * FROM users", (err2, users) => {
            res.render('admin', { orders, users, user: req.session.user });
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('\n=== EDUCATIONAL VULNERABILITY DEMONSTRATION ===');
    console.log('This application contains INTENTIONAL security vulnerabilities for educational purposes.');
    console.log('DO NOT use this code in production!\n');
});
