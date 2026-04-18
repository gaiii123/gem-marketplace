import db from '../config/db.js';

// --- OVERVIEW STATS ---
export const getDashboardStats = async (req, res) => {
  try {
    const [[{ totalCustomers }]] = await db.query(`SELECT COUNT(*) as totalCustomers FROM users WHERE role = 'customer'`);
    const [[{ totalSellers }]]   = await db.query(`SELECT COUNT(*) as totalSellers FROM users WHERE role = 'seller'`);
    const [[{ pendingSellers }]] = await db.query(`SELECT COUNT(*) as pendingSellers FROM users WHERE role = 'seller' AND sellerStatus = 'pending'`);
    const [[{ totalListings }]]  = await db.query(`SELECT COUNT(*) as totalListings FROM gemstones`);
    const [[{ pendingListings }]]= await db.query(`SELECT COUNT(*) as pendingListings FROM gemstones WHERE status = 'pending_approval'`);
    const [[{ approvedListings }]]= await db.query(`SELECT COUNT(*) as approvedListings FROM gemstones WHERE status = 'approved'`);

    res.json({
      data: {
        customers: { total: totalCustomers },
        sellers: { total: totalSellers, pending: pendingSellers },
        listings: { total: totalListings, pending: pendingListings, approved: approvedListings }
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats', error: err });
  }
};

// --- SELLERS ---
export const getPendingSellers = async (req, res) => {
  try {
    // FIXED: Removed "as _id"
    const [rows] = await db.query(`SELECT id, name, email, businessName, createdAt, sellerStatus FROM users WHERE role = 'seller' AND sellerStatus = 'pending'`);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch sellers', error: err });
  }
};

export const getAllSellers = async (req, res) => {
  try {
    // FIXED: Removed "as _id"
    const [rows] = await db.query(`SELECT id, name, email, businessName, createdAt, sellerStatus FROM users WHERE role = 'seller'`);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch sellers', error: err });
  }
};

export const approveSeller = async (req, res) => {
  try {
    await db.query(`UPDATE users SET sellerStatus = 'approved' WHERE id = ?`, [req.params.id]);
    res.json({ message: 'Seller approved' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to approve seller', error: err });
  }
};

export const rejectSeller = async (req, res) => {
  try {
    await db.query(`UPDATE users SET sellerStatus = 'rejected' WHERE id = ?`, [req.params.id]);
    res.json({ message: 'Seller rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reject seller', error: err });
  }
};

// --- LISTINGS ---
// Helper to format the data so React gets the nesting it expects
const formatListings = (rows) => rows.map(row => {
  let parsedImages = [];
  if (row.images) {
    parsedImages = typeof row.images === 'string' ? JSON.parse(row.images) : row.images;
  }

  return {
    id: row.id, // FIXED: Changed _id to id
    name: row.name,
    type: row.type,
    description: row.description,
    price: row.price,
    status: row.status,
    createdAt: row.createdAt,
    
    weight: row.weight,
    cut: row.cut,
    color: row.color,
    clarity: row.clarity,
    origin: row.origin,
    
    dimensions: { length: row.dim_length, width: row.dim_width, depth: row.dim_depth },
    certification: { hasCertification: row.cert_has, lab: row.cert_lab, reportNumber: row.cert_report },
    images: parsedImages,
    
    seller: {
      name: row.sellerName,
      businessName: row.sellerBusinessName
    }
  };
});

export const getPendingListings = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT g.*, u.name as sellerName, u.businessName as sellerBusinessName 
      FROM gemstones g 
      JOIN users u ON g.sellerId = u.id 
      WHERE g.status = 'pending_approval'
    `);
    res.json({ data: formatListings(rows) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch listings', error: err });
  }
};

export const getAllListings = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT g.*, u.name as sellerName, u.businessName as sellerBusinessName 
      FROM gemstones g 
      JOIN users u ON g.sellerId = u.id
    `);
    res.json({ data: formatListings(rows) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch listings', error: err });
  }
};

export const approveListing = async (req, res) => {
  try {
    await db.query(`UPDATE gemstones SET status = 'approved' WHERE id = ?`, [req.params.id]);
    res.json({ message: 'Listing approved' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to approve listing', error: err });
  }
};

export const rejectListing = async (req, res) => {
  try {
    await db.query(`UPDATE gemstones SET status = 'rejected' WHERE id = ?`, [req.params.id]);
    res.json({ message: 'Listing rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reject listing', error: err });
  }
};