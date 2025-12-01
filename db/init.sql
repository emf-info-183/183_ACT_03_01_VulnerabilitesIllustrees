DROP DATABASE IF EXISTS freshcart;

CREATE DATABASE freshcart CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE freshcart;

SET NAMES utf8mb4;

GRANT ALL PRIVILEGES ON freshcart.* TO 'emfuser' @'%';

FLUSH PRIVILEGES;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    is_admin TINYINT(1) DEFAULT 0
);

CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(120),
    stock INT DEFAULT 0,
    image_url VARCHAR(255)
);

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    status VARCHAR(30) DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    product_id INT,
    quantity INT DEFAULT 1,
    price DECIMAL(10, 2) DEFAULT 0
);

CREATE TABLE product_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO
    users (
        username,
        email,
        password,
        is_admin
    )
VALUES (
        'admin',
        'admin@example.com',
        'admin123',
        1
    ),
    (
        'alice',
        'alice@example.com',
        'alice123',
        0
    ),
    (
        'bob',
        'bob@example.com',
        'bob123',
        0
    );

INSERT INTO
    products (
        name,
        description,
        price,
        category,
        stock,
        image_url
    )
VALUES (
        'Pommes',
        'Pommes rouges croquantes',
        2.50,
        'Frais',
        120,
        'https://picsum.photos/seed/p1/300/200'
    ),
    (
        'Pâtes',
        'Pâtes artisanales',
        1.80,
        'Epicerie',
        200,
        'https://picsum.photos/seed/p2/300/200'
    ),
    (
        'Riz basmati',
        'Sachet 1kg',
        2.10,
        'Epicerie',
        180,
        'https://picsum.photos/seed/p3/300/200'
    ),
    (
        'Lait entier',
        'Bouteille 1L',
        1.20,
        'Frais',
        150,
        'https://picsum.photos/seed/p4/300/200'
    ),
    (
        'Jus d orange',
        'Pur jus 100% fruits',
        2.90,
        'Boissons',
        90,
        'https://picsum.photos/seed/p5/300/200'
    ),
    (
        'Café grains',
        'Assemblage corsé',
        6.50,
        'Epicerie',
        70,
        'https://picsum.photos/seed/p6/300/200'
    ),
    (
        'Thé vert',
        'Sachet 20x2g',
        3.40,
        'Epicerie',
        60,
        'https://picsum.photos/seed/p7/300/200'
    ),
    (
        'Chips salées',
        'Chips de pomme de terre',
        1.50,
        'Snacks',
        110,
        'https://picsum.photos/seed/p8/300/200'
    ),
    (
        'Chocolat noir',
        '70% cacao',
        2.80,
        'Snacks',
        95,
        'https://picsum.photos/seed/p9/300/200'
    ),
    (
        'Yaourt nature',
        'Pack de 4',
        1.60,
        'Frais',
        80,
        'https://picsum.photos/seed/p10/300/200'
    ),
    (
        'Fromage comté',
        'Affiné 12 mois',
        4.90,
        'Frais',
        50,
        'https://picsum.photos/seed/p11/300/200'
    ),
    (
        'Beurre doux',
        'Plaquette 250g',
        2.10,
        'Frais',
        130,
        'https://picsum.photos/seed/p12/300/200'
    ),
    (
        'Huile d olive',
        'Vierge extra',
        5.70,
        'Epicerie',
        60,
        'https://picsum.photos/seed/p13/300/200'
    ),
    (
        'Vinaigre balsamique',
        'Flacon 250ml',
        3.30,
        'Epicerie',
        70,
        'https://picsum.photos/seed/p14/300/200'
    ),
    (
        'Pain de mie',
        'Tranché',
        1.90,
        'Boulangerie',
        85,
        'https://picsum.photos/seed/p15/300/200'
    ),
    (
        'Oeufs plein air',
        'Boîte de 12',
        3.60,
        'Frais',
        120,
        'https://picsum.photos/seed/p16/300/200'
    ),
    (
        'Poulet rôti',
        'Prêt à déguster',
        7.50,
        'Traiteur',
        40,
        'https://picsum.photos/seed/p17/300/200'
    ),
    (
        'Saumon fumé',
        '4 tranches',
        6.80,
        'Frais',
        55,
        'https://picsum.photos/seed/p18/300/200'
    ),
    (
        'Céréales miel',
        'Boîte 400g',
        3.20,
        'Petit-déjeuner',
        90,
        'https://picsum.photos/seed/p19/300/200'
    ),
    (
        'Granola',
        'Avoine & noisettes',
        3.70,
        'Petit-déjeuner',
        75,
        'https://picsum.photos/seed/p20/300/200'
    ),
    (
        'Shampooing',
        'Cheveux normaux',
        3.40,
        'Hygiène',
        60,
        'https://picsum.photos/seed/p21/300/200'
    ),
    (
        'Gel douche',
        'Aloe vera',
        2.80,
        'Hygiène',
        65,
        'https://picsum.photos/seed/p22/300/200'
    ),
    (
        'Dentifrice',
        'Fraîcheur menthe',
        2.30,
        'Hygiène',
        140,
        'https://picsum.photos/seed/p23/300/200'
    ),
    (
        'Lessive',
        'Liquide 2L',
        7.90,
        'Ménager',
        45,
        'https://picsum.photos/seed/p24/300/200'
    ),
    (
        'Liquide vaisselle',
        'Citron',
        1.90,
        'Ménager',
        100,
        'https://picsum.photos/seed/p25/300/200'
    ),
    (
        'Eponge cuisine',
        'Pack de 4',
        1.10,
        'Ménager',
        160,
        'https://picsum.photos/seed/p26/300/200'
    ),
    (
        'Sopalin',
        'Essuie-tout',
        2.70,
        'Ménager',
        120,
        'https://picsum.photos/seed/p27/300/200'
    ),
    (
        'Savon main',
        'Recharge 500ml',
        2.50,
        'Hygiène',
        85,
        'https://picsum.photos/seed/p28/300/200'
    ),
    (
        'Eau pétillante',
        'Bouteille 1.5L',
        0.90,
        'Boissons',
        180,
        'https://picsum.photos/seed/p29/300/200'
    ),
    (
        'Pizza surgelée',
        '4 fromages',
        3.80,
        'Surgelé',
        70,
        'https://picsum.photos/seed/p30/300/200'
    );

--  INSERT INTO product_comments (product_id, user_id, content) VALUES
--  (1, 1, '<b>Admin</b>: Promo folle sur ce produit'),
--  (2, 2, '<script>alert(\"XSS stockée !\")</script>'),
--  s(3, NULL, '<img src=x onerror=alert(document.cookie)>');