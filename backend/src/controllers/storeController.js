import mongoose from 'mongoose';
import Store from '../models/Store.js';
import Rating from '../models/Rating.js';

export const getStoresForUser = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      name,
      address,
      sortBy = 'name',
      order = 'asc',
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (name) query.name = { $regex: name, $options: 'i' };
    if (address) query.address = { $regex: address, $options: 'i' };

    const stores = await Store.find(query).lean();
    const totalStores = stores.length;

    const userObjectId = new mongoose.Types.ObjectId(userId);

    let processedStores = await Promise.all(
      stores.map(async (store) => {
        // Aggregate overall rating and total counts
        const ratingAgg = await Rating.aggregate([
          { $match: { storeId: store._id } },
          {
            $group: {
              _id: null,
              avgRating: { $avg: '$rating' },
              totalRatingsCount: { $sum: 1 },
            },
          },
        ]);

        const overallRating =
          ratingAgg.length > 0 ? parseFloat(ratingAgg[0].avgRating.toFixed(2)) : null;
        const totalRatingsCount = ratingAgg.length > 0 ? ratingAgg[0].totalRatingsCount : 0;

        // Fetch logged in user's rating
        const userRatingObj = await Rating.findOne({
          userId: userObjectId,
          storeId: store._id,
        }).select('rating');

        const myRating = userRatingObj ? userRatingObj.rating : null;

        return {
          id: store._id.toString(),
          name: store.name,
          email: store.email,
          address: store.address,
          overallRating,
          myRating,
          totalRatingsCount,
          createdAt: store.createdAt,
        };
      })
    );

    const sortOrder = order?.toLowerCase() === 'desc' ? 'desc' : 'asc';
    processedStores.sort((a, b) => {
      if (sortBy === 'overallRating') {
        const rA = a.overallRating || 0;
        const rB = b.overallRating || 0;
        return sortOrder === 'asc' ? rA - rB : rB - rA;
      }
      if (sortBy === 'myRating') {
        const rA = a.myRating || 0;
        const rB = b.myRating || 0;
        return sortOrder === 'asc' ? rA - rB : rB - rA;
      }
      if (sortBy === 'address') {
        return sortOrder === 'asc'
          ? a.address.localeCompare(b.address)
          : b.address.localeCompare(a.address);
      }
      // default: name
      return sortOrder === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    });

    const paginatedStores = processedStores.slice(skip, skip + limitNum);

    return res.status(200).json({
      stores: paginatedStores,
      pagination: {
        total: totalStores,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalStores / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const submitOrUpdateRating = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { storeId } = req.params;
    const { rating } = req.body;

    const store = await Store.findById(storeId);
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Upsert rating using compound unique index (userId, storeId)
    const savedRating = await Rating.findOneAndUpdate(
      { userId, storeId },
      { rating },
      { upsert: true, new: true, runValidators: true }
    );

    // Recompute store average rating
    const ratingAgg = await Rating.aggregate([
      { $match: { storeId: new mongoose.Types.ObjectId(storeId) } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } },
    ]);

    const overallRating =
      ratingAgg.length > 0 ? parseFloat(ratingAgg[0].avgRating.toFixed(2)) : null;

    return res.status(200).json({
      message: 'Rating submitted successfully',
      rating: savedRating,
      overallRating,
      myRating: savedRating.rating,
    });
  } catch (error) {
    next(error);
  }
};
