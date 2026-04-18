import express from 'express';
import { 
  getDashboardStats, 
  getPendingSellers, getAllSellers, approveSeller, rejectSeller,
  getPendingListings, getAllListings, approveListing, rejectListing 
} from '../controllers/adminController.js';

const router = express.Router();

// DASHBOARD
router.get('/dashboard', getDashboardStats);

// SELLERS
router.get('/sellers', getAllSellers);
router.get('/sellers/pending', getPendingSellers);
router.put('/sellers/:id/approve', approveSeller);
router.put('/sellers/:id/reject', rejectSeller);

// LISTINGS
router.get('/listings', getAllListings);
router.get('/listings/pending', getPendingListings);
router.put('/listings/:id/approve', approveListing);
router.put('/listings/:id/reject', rejectListing);

export default router;