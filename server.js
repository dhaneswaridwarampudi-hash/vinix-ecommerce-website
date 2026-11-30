
const express = require('express');
const path = require('path');
const { Database } = require('node:sqlite');

const app = express();
const PORT = process.env.PORT || 3000;

// Create SQLite database
const databaseFolder =
    process.env.RAILWAY_VOLUME_MOUNT_PATH || __dirname;

const db = new Database(
    path.join(databaseFolder, 'shopease.db')
);

db.exec('PRAGMA foreign_keys = ON');

// Create database tables
db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price INTEGER NOT NULL,
        emoji TEXT NOT NULL,
        description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        total INTEGER NOT NULL,
        status TEXT DEFAULT 'demo',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price_each INTEGER NOT NULL,
        FOREIGN KEY(order_id) REFERENCES orders(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
    );
`);

// Sample products
const sampleProducts = [
    {
        id: 1,
        name: 'Wireless Headphones',
        category: 'Electronics',
        price: 1499,
        emoji: '🎧',
        description: 'Enjoy clear sound and comfortable listening.'
    },
    {
        id: 2,
        name: 'Smart Watch',
        category: 'Electronics',
        price: 2499,
        emoji: '⌚',
        description: 'Track your daily activities in style.'
    },
    {
        id: 3,
        name: 'Casual T-Shirt',
        category: 'Fashion',
        price: 599,
        emoji: '👕',
        description: 'Comfortable everyday casual wear.'
    },
    {
        id: 4,
        name: 'Stylish Shoes',
        category: 'Fashion',
        price: 1799,
        emoji: '👟',
        description: 'Modern shoes for everyday comfort.'
    },
    {
        id: 5,
        name: 'Table Lamp',
        category: 'Home',
        price: 899,
        emoji: '💡',
        description: 'Add a warm touch to your room.'
    },
    {
        id: 6,
        name: 'Coffee Mug',
        category: 'Home',
        price: 299,
        emoji: '☕',
        description: 'A simple mug for your favourite drink.'
    },
    {
        id: 7,
        name: 'Travel Backpack',
        category: 'Accessories',
        price: 1299,
        emoji: '🎒',
        description: 'A useful bag for daily travel.'
    },
    {
        id: 8,
        name: 'Sunglasses',
        category: 'Accessories',
        price: 799,
        emoji: '🕶️',
        description: 'Complete your look with stylish eyewear.'
    }
];

// Add sample products only when the table is empty
const productCount = db
    .prepare('SELECT COUNT(*) AS count FROM products')
    .get().count;

if (productCount === 0) {
    const insertProduct = db.prepare(`
        INSERT INTO products
        (id, name, category, price, emoji, description)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const product of sampleProducts) {
        insertProduct.run(
            product.id,
            product.name,
            product.category,
            product.price,
            product.emoji,
            product.description
        );
    }
}

// Middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Get all products
app.get('/api/products', (req, res) => {
    const products = db.prepare(
        'SELECT * FROM products ORDER BY id'
    ).all();

    res.json(products);
});

// Place a demo order
app.post('/api/orders', (req, res) => {
    const items = req.body?.items;

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
        return res.status(400).json({
            error: 'Your cart is empty or invalid.'
        });
    }

    const seenIds = new Set();
    let total = 0;
    const orderItems = [];

    for (const item of items) {
        if (
            !Number.isSafeInteger(item?.id) ||
            !Number.isSafeInteger(item?.quantity) ||
            item.quantity < 1 ||
            item.quantity > 20 ||
            seenIds.has(item.id)
        ) {
            return res.status(400).json({
                error: 'Invalid product or quantity.'
            });
        }

        seenIds.add(item.id);

        const product = db.prepare(
            'SELECT id, price FROM products WHERE id = ?'
        ).get(item.id);

        if (!product) {
            return res.status(400).json({
                error: 'A selected product does not exist.'
            });
        }

        total += product.price * item.quantity;

        orderItems.push({
            productId: product.id,
            quantity: item.quantity,
            price: product.price
        });
    }

    try {
        db.exec('BEGIN');

        const orderResult = db.prepare(`
            INSERT INTO orders (total, status)
            VALUES (?, 'demo')
        `).run(total);

        const orderId = Number(orderResult.lastInsertRowid);

        const insertItem = db.prepare(`
            INSERT INTO order_items
            (order_id, product_id, quantity, price_each)
            VALUES (?, ?, ?, ?)
        `);

        for (const item of orderItems) {
            insertItem.run(
                orderId,
                item.productId,
                item.quantity,
                item.price
            );
        }

        db.exec('COMMIT');

        res.status(201).json({
            message: 'Your demo order was placed successfully!',
            orderId,
            total
        });

    } catch (error) {
        db.exec('ROLLBACK');
        console.error('Order error:', error);

        res.status(500).json({
            error: 'Unable to place your order.'
        });
    }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShopEase server running at http://localhost:${PORT}`);
});
