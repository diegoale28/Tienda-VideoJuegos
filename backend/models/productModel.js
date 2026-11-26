const db = require('../config/db');

const Product = {
  getAll: async () => {
    const [rows] = await db.query('SELECT * FROM products ORDER BY id DESC');
    return rows;
  },
  create: async (data) => {
    const { title, category_id, platform, price, stock, image } = data;
    const [result] = await db.query(
      'INSERT INTO products (title, category_id, platform, price, stock, image) VALUES (?, ?, ?, ?, ?, ?)',
      [title, category_id, platform, price, stock, image]
    );
    return result.insertId;
  },
  update: async (id, data) => {
    const { title, category_id, platform, price, stock, image } = data;
    await db.query(
      'UPDATE products SET title=?, category_id=?, platform=?, price=?, stock=?, image=? WHERE id=?',
      [title, category_id, platform, price, stock, image, id]
    );
  },
  delete: async (id) => {
    await db.query('DELETE FROM products WHERE id = ?', [id]);
  }
};

module.exports = Product;