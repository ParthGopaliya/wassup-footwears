/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

const JWT_SECRET = process.env.JWT_SECRET || 'wassup_secret_jwt_key_2026';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// Ensure data directories exist
const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

// Default initial settings
const DEFAULT_SETTINGS = {
  whatsappNumber: '+919999999999', // Default seller WhatsApp number
  welcomeMessage: 'Hi Wassup Footwears! I would like to inquire about the *{productName}* in size *{selectedSize}* and color *{selectedColor}*. Here is the product image URL for reference: {productImage}',
  storeName: 'Wassup Footwears',
  address: '123 Sneaker Lane, Style Hub, India',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
};

// Default premium sneakers catalog
const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Wassup Retro-Glow',
    price: 3499,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    description: 'Throw back to the golden era of streetwear with modern cushioning. Wassup Retro-Glow combines premium suede overlays with breathable mesh and subtle reflective details that catch the light at night.',
    colors: ['Scarlet Red', 'Classic Black', 'Midnight Navy'],
    stockStatus: 'In Stock',
    category: 'Men',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-2',
    name: 'Wassup Street-Rider Classic',
    price: 3999,
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&q=80&w=600',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    description: 'Designed for the concrete jungle. Built with a responsive high-density midsole and highly durable vulcanized rubber outsole. Features a sleek cyberpunk color profile for an unmistakable street vibe.',
    colors: ['Neon Volt', 'Cool Grey', 'Chalk White'],
    stockStatus: 'Low Stock',
    category: 'Men',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-3',
    name: 'Wassup Pastel Cloud',
    price: 2999,
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=600',
    sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    description: 'Walk on clouds. Extremely lightweight athletic sneakers crafted with premium memory-foam insoles and a flexible knit upper. Adorned with a beautiful pastel color gradient that matches any casual fit.',
    colors: ['Cotton Candy', 'Mint Sage', 'Lavender Haze'],
    stockStatus: 'In Stock',
    category: 'Women',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-4',
    name: 'Wassup Gold-Coast Comfort',
    price: 4499,
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=600',
    sizes: ['UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    description: 'Effortless luxury. Crafted with butter-soft nubuck leather, accented with brass gold details. Features a dual-density footbed for long walks by the beach or bustling city streets.',
    colors: ['Mustard Yellow', 'Rich Tan', 'Off-White'],
    stockStatus: 'In Stock',
    category: 'Unisex',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-5',
    name: 'Wassup Cyberpunk High-Top',
    price: 4999,
    image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&q=80&w=600',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    description: 'Make a bold statement. Waterproof high-top design featuring dynamic strap lock buckles and a robust tactical sole. Engineered with high ankle support for rugged comfort and durability.',
    colors: ['Stealth Black', 'Crimson Edge', 'Desert Sand'],
    stockStatus: 'Low Stock',
    category: 'Men',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-6',
    name: 'Wassup Kids Aero-Lite',
    price: 1999,
    image: 'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?auto=format&fit=crop&q=80&w=600',
    sizes: ['UK 11K', 'UK 12K', 'UK 13K', 'UK 1', 'UK 2', 'UK 3'],
    description: 'Flexible, durable, and playful. Made specifically for tiny active feet with hook-and-loop adjustable straps, reinforced rubber toe-cap, and ultra-flexible light soles that won\'t mark school floors.',
    colors: ['Electric Blue', 'Hot Pink', 'Lego Orange'],
    stockStatus: 'In Stock',
    category: 'Kids',
    createdAt: new Date().toISOString(),
  },
];

// Load or initialize files
if (!fs.existsSync(SETTINGS_FILE)) {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2));
}

if (!fs.existsSync(PRODUCTS_FILE)) {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(DEFAULT_PRODUCTS, null, 2));
}

// Helper to read data safely
function readProducts() {
  try {
    return JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
  } catch (e) {
    return DEFAULT_PRODUCTS;
  }
}

function writeProducts(data: any) {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(data, null, 2));
}

function readSettings() {
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

function writeSettings(data: any) {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2));
}

// Express middlewares
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve uploads folder statically
app.use('/uploads', express.static(UPLOADS_DIR));

// Admin authentication middleware
const authenticateAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access denied. No token provided.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    (req as any).admin = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
  }
};

// --- API ENDPOINTS ---

// Seller Admin Login
app.post('/api/auth/login', (req, res) => {
  const { password } = req.body;
  if (!password) {
    res.status(400).json({ error: 'Password is required' });
    return;
  }

  if (password === ADMIN_PASSWORD) {
    // Generate JWT token (expires in 7 days)
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid administrator password.' });
  }
});

// Verify Admin Token
app.get('/api/auth/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.json({ valid: false });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    jwt.verify(token, JWT_SECRET);
    res.json({ valid: true });
  } catch (error) {
    res.json({ valid: false });
  }
});

// Fetch all products
app.get('/api/products', (req, res) => {
  res.json(readProducts());
});

// Fetch single product
app.get('/api/products/:id', (req, res) => {
  const products = readProducts();
  const product = products.find((p: any) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
  } else {
    res.json(product);
  }
});

// Create product (Admin only)
app.post('/api/products', authenticateAdmin, (req, res) => {
  const { name, price, image, sizes, description, colors, stockStatus, category } = req.body;

  if (!name || !price || !image || !sizes || !category) {
    res.status(400).json({ error: 'Name, price, image, sizes, and category are required' });
    return;
  }

  const products = readProducts();
  const newProduct = {
    id: 'prod-' + Date.now().toString(36),
    name,
    price: Number(price),
    image,
    sizes: Array.isArray(sizes) ? sizes : [sizes],
    description: description || '',
    colors: Array.isArray(colors) ? colors : colors ? [colors] : [],
    stockStatus: stockStatus || 'In Stock',
    category,
    createdAt: new Date().toISOString(),
  };

  products.unshift(newProduct);
  writeProducts(products);
  res.status(201).json(newProduct);
});

// Update product (Admin only)
app.put('/api/products/:id', authenticateAdmin, (req, res) => {
  const products = readProducts();
  const index = products.findIndex((p: any) => p.id === req.params.id);

  if (index === -1) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const { name, price, image, sizes, description, colors, stockStatus, category } = req.body;

  products[index] = {
    ...products[index],
    name: name ?? products[index].name,
    price: price ? Number(price) : products[index].price,
    image: image ?? products[index].image,
    sizes: sizes ?? products[index].sizes,
    description: description ?? products[index].description,
    colors: colors ?? products[index].colors,
    stockStatus: stockStatus ?? products[index].stockStatus,
    category: category ?? products[index].category,
  };

  writeProducts(products);
  res.json(products[index]);
});

// Delete product (Admin only)
app.delete('/api/products/:id', authenticateAdmin, (req, res) => {
  const products = readProducts();
  const filtered = products.filter((p: any) => p.id !== req.params.id);

  if (products.length === filtered.length) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  writeProducts(filtered);
  res.json({ success: true, message: 'Product deleted successfully' });
});

// Fetch settings (Public)
app.get('/api/settings', (req, res) => {
  res.json(readSettings());
});

// Update settings (Admin only)
app.post('/api/settings', authenticateAdmin, (req, res) => {
  const { whatsappNumber, welcomeMessage, storeName, address, instagramUrl, facebookUrl } = req.body;

  if (!whatsappNumber || !storeName) {
    res.status(400).json({ error: 'WhatsApp number and store name are required' });
    return;
  }

  const settings = {
    whatsappNumber,
    welcomeMessage: welcomeMessage || DEFAULT_SETTINGS.welcomeMessage,
    storeName,
    address: address || '',
    instagramUrl: instagramUrl || '',
    facebookUrl: facebookUrl || '',
  };

  writeSettings(settings);
  res.json(settings);
});

// Handle custom Base64 image upload
app.post('/api/upload', authenticateAdmin, (req, res) => {
  const { filename, base64Data } = req.body;

  if (!filename || !base64Data) {
    res.status(400).json({ error: 'Filename and base64Data are required' });
    return;
  }

  try {
    // Extract actual base64 content
    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      res.status(400).json({ error: 'Invalid Base64 format' });
      return;
    }

    const type = matches[1];
    const dataBuffer = Buffer.from(matches[2], 'base64');
    
    // Generate a unique safe filename
    const ext = filename.split('.').pop() || 'jpg';
    const safeName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, safeName);

    fs.writeFileSync(filePath, dataBuffer);

    // Return the relative URL of the uploaded image
    res.json({ url: `/uploads/${safeName}` });
  } catch (error: any) {
    res.status(500).json({ error: `Upload failed: ${error.message}` });
  }
});

// --- VITE INTERPRETATION ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve index.html for all non-API paths (Express v4 format)
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        next();
      } else {
        res.sendFile(path.join(distPath, 'index.html'));
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
