import mongoose from 'mongoose';
import Store from '../models/Store.js';
import Rating from '../models/Rating.js';

export const getOwnerDashboard = async (req, res, next) => {
  try {
    const ownerId = req.user.id;

    // Find stores owned by this user
    const stores = await Store.find({ ownerId }).lean();

    if (stores.length === 0) {
      return res.status(200).json({
        hasStore: false,
        message: 'No store currently linked to your Store Owner account.',
        averageRating: null,
        totalRatings: 0,
        raters: [],
      });
    }

    const primaryStore = stores[0];

    // Fetch ratings for primary store populated with user info
    const ratings = await Rating.find({ storeId: primaryStore._id })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const totalRatings = ratings.length;
    let averageRating = null;

    if (totalRatings > 0) {
      const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
      averageRating = parseFloat((sum / totalRatings).toFixed(2));
    }

    const raters = ratings
      .filter((r) => r.userId) // filter out deleted user refs if any
      .map((r) => ({
        ratingId: r._id.toString(),
        userId: r.userId._id.toString(),
        name: r.userId.name,
        email: r.userId.email,
        rating: r.rating,
        ratedAt: r.createdAt,
      }));

    return res.status(200).json({
      hasStore: true,
      store: {
        id: primaryStore._id.toString(),
        name: primaryStore.name,
        email: primaryStore.email,
        address: primaryStore.address,
      },
      averageRating,
      totalRatings,
      raters,
      allOwnedStores: stores.map((s) => ({
        id: s._id.toString(),
        name: s.name,
      })),
    });
  } catch (error) {
    next(error);
  }
};
