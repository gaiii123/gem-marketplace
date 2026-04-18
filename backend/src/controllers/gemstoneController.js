import db from '../config/db.js';

// CREATE LISTING
export const createListing = async (req, res) => {
  try {
    const { name, type, description, weight, cut, color, clarity, origin, price } = req.body;
    const dimensions = JSON.parse(req.body.dimensions || '{}');
    const certification = JSON.parse(req.body.certification || '{}');
    const sellerId = 1; // Replace with req.user.id later

    // 1. Process Images: Create public URLs for the files Multer saved
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const imageArray = req.files ? req.files.map(file => ({
      url: `${baseUrl}/uploads/${file.filename}`
    })) : [];

    // 2. Insert into database (converting the array to a JSON string)
    await db.query(
      `INSERT INTO gemstones 
      (name, type, description, weight, cut, color, clarity, origin, price, sellerId, status, 
       dim_length, dim_width, dim_depth, cert_has, cert_lab, cert_report, images) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, type, description, weight, cut, color, clarity, origin, price, sellerId, 'pending_approval',
        dimensions.length || null, dimensions.width || null, dimensions.depth || null,
        certification.hasCertification || false, certification.lab || null, certification.reportNumber || null,
        JSON.stringify(imageArray) // Save the images array here!
      ]
    );

    res.json({ success: true, message: 'Listing submitted for approval' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create listing', error: err });
  }
};

// UPDATE LISTING
export const updateListing = async (req, res) => {
  try {
    const { name, type, description, weight, cut, color, clarity, origin, price } = req.body;
    const dimensions = JSON.parse(req.body.dimensions || '{}');
    const certification = JSON.parse(req.body.certification || '{}');

    // Process new images if the user uploaded any
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    let newImages = null;
    
    if (req.files && req.files.length > 0) {
      newImages = JSON.stringify(req.files.map(file => ({
        url: `${baseUrl}/uploads/${file.filename}`
      })));
    }

    // If newImages is not null, update the images column. Otherwise, use COALESCE to keep the old ones.
    await db.query(
      `UPDATE gemstones 
       SET name=?, type=?, description=?, weight=?, cut=?, color=?, clarity=?, origin=?, price=?, status='pending_approval',
           dim_length=?, dim_width=?, dim_depth=?, cert_has=?, cert_lab=?, cert_report=?,
           images = COALESCE(?, images)
       WHERE id=?`,
      [
        name, type, description, weight, cut, color, clarity, origin, price, 
        dimensions.length || null, dimensions.width || null, dimensions.depth || null,
        certification.hasCertification || false, certification.lab || null, certification.reportNumber || null,
        newImages, // Will only overwrite if new files were uploaded
        req.params.id
      ]
    );

    res.json({ success: true, message: 'Listing updated and pending re-approval' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update listing', error: err });
  }
};

// GET ALL APPROVED (For the Public Browse Page)
export const getApprovedListings = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM gemstones WHERE status = 'approved'`);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch listings', error: err });
  }
};




/// GET SINGLE LISTING
export const getSingleListing = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM gemstones WHERE id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Listing not found' });

    const row = rows[0];
    
    // Ensure the images JSON is parsed correctly for the React form
    let parsedImages = [];
    if (row.images) {
      parsedImages = typeof row.images === 'string' ? JSON.parse(row.images) : row.images;
    }

    const formattedData = {
      ...row,
      dimensions: { length: row.dim_length, width: row.dim_width, depth: row.dim_depth },
      certification: { hasCertification: row.cert_has, lab: row.cert_lab, reportNumber: row.cert_report },
      images: parsedImages
    };

    res.json({ data: formattedData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch listing', error: err });
  }
};

// GET SELLER'S LISTINGS (For the Seller Dashboard)
export const getSellerListings = async (req, res) => {
  try {
    // MOCK SELLER ID: Replace with req.user.id once JWT is implemented
    const sellerId = 1; 

    const [rows] = await db.query(`SELECT * FROM gemstones WHERE sellerId = ? ORDER BY createdAt DESC`, [sellerId]);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your listings', error: err });
  }
};



// DELETE LISTING
export const deleteListing = async (req, res) => {
  try {
    // Delete the listing from the database
    await db.query(`DELETE FROM gemstones WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Listing deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete listing', error: err });
  }
};