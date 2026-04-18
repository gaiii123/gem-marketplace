import express from 'express';
import multer from 'multer';
import { 
  createListing, 
  getApprovedListings, 
  getSingleListing, 
  updateListing, 
  deleteListing, 
  getSellerListings 
} from '../controllers/gemstoneController.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' }); 

// CREATE LISTING
router.post('/', upload.array('images', 10), createListing);

// GET ALL APPROVED LISTINGS (For the public marketplace)
router.get('/', getApprovedListings);

// GET SELLER'S LISTINGS (For the seller dashboard)
// Note: Put this BEFORE '/:id' so Express doesn't think "seller" is an ID!
router.get('/seller/my-listings', getSellerListings);

// GET SINGLE LISTING
router.get('/:id', getSingleListing);

// UPDATE LISTING
router.put('/:id', upload.array('images', 10), updateListing);

// DELETE LISTING
router.delete('/:id', deleteListing);

export default router;