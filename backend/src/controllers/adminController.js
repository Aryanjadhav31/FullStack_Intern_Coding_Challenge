import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Store from '../models/Store.js';
import Rating from '../models/Rating.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.countDocuments(),
      Store.countDocuments(),
      Rating.countDocuments(),
    ]);

    return res.status(200).json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        error: 'Conflict',
        errors: { email: 'An account with this email address already exists' },
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      address,
      role,
    });

    return res.status(201).json({
      message: 'User created successfully by Administrator',
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        address: newUser.address,
        role: newUser.role,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createStore = async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const existingStore = await Store.findOne({ email: email.toLowerCase() });
    if (existingStore) {
      return res.status(409).json({
        error: 'Conflict',
        errors: { email: 'A store with this email address already exists' },
      });
    }

    if (ownerId) {
      const owner = await User.findById(ownerId);
      if (!owner || owner.role !== 'STORE_OWNER') {
        return res.status(400).json({
          error: 'Validation Error',
          errors: { ownerId: 'Selected user must exist and have the STORE_OWNER role' },
        });
      }
    }

    const newStore = await Store.create({
      name,
      email: email.toLowerCase(),
      address,
      ownerId: ownerId || null,
    });

    const populatedStore = await Store.findById(newStore._id).populate('ownerId', 'name email');

    return res.status(201).json({
      message: 'Store created successfully',
      store: {
        id: populatedStore._id.toString(),
        name: populatedStore.name,
        email: populatedStore.email,
        address: populatedStore.address,
        owner: populatedStore.ownerId
          ? {
              id: populatedStore.ownerId._id.toString(),
              name: populatedStore.ownerId.name,
              email: populatedStore.ownerId.email,
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const {
      name,
      email,
      address,
      role,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (name) query.name = { $regex: name, $options: 'i' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (address) query.address = { $regex: address, $options: 'i' };
    if (role) query.role = role;

    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order?.toLowerCase() === 'asc' ? 1 : -1;

    const [totalUsers, users] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select('-password')
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum)
        .lean(),
    ]);

    // For store owners, compute their store's overall rating
    const formattedUsers = await Promise.all(
      users.map(async (user) => {
        let storeRating = null;
        let storesCount = 0;

        if (user.role === 'STORE_OWNER') {
          const ownedStores = await Store.find({ ownerId: user._id }).select('_id');
          storesCount = ownedStores.length;

          if (storesCount > 0) {
            const storeIds = ownedStores.map((s) => s._id);
            const ratingAgg = await Rating.aggregate([
              { $match: { storeId: { $in: storeIds } } },
              { $group: { _id: null, avgRating: { $avg: '$rating' } } },
            ]);

            if (ratingAgg.length > 0) {
              storeRating = parseFloat(ratingAgg[0].avgRating.toFixed(2));
            }
          }
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          address: user.address,
          role: user.role,
          createdAt: user.createdAt,
          storeRating,
          storesCount,
        };
      })
    );

    return res.status(200).json({
      users: formattedUsers,
      pagination: {
        total: totalUsers,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalUsers / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getStores = async (req, res, next) => {
  try {
    const {
      name,
      email,
      address,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (name) query.name = { $regex: name, $options: 'i' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (address) query.address = { $regex: address, $options: 'i' };

    const validSortFields = ['name', 'email', 'address', 'createdAt'];
    const isRatingSort = sortBy === 'overallRating';
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order?.toLowerCase() === 'asc' ? 1 : -1;

    const totalStores = await Store.countDocuments(query);
    const stores = await Store.find(query)
      .populate('ownerId', 'name email')
      .sort(!isRatingSort ? { [sortField]: sortOrder } : {})
      .lean();

    // Calculate aggregated overall ratings for stores
    let processedStores = await Promise.all(
      stores.map(async (store) => {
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

        return {
          id: store._id.toString(),
          name: store.name,
          email: store.email,
          address: store.address,
          overallRating,
          totalRatingsCount,
          createdAt: store.createdAt,
          owner: store.ownerId
            ? {
                id: store.ownerId._id.toString(),
                name: store.ownerId.name,
                email: store.ownerId.email,
              }
            : null,
        };
      })
    );

    if (isRatingSort) {
      processedStores.sort((a, b) => {
        const rA = a.overallRating || 0;
        const rB = b.overallRating || 0;
        return sortOrder === 1 ? rA - rB : rB - rA;
      });
    }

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

export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password').lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let ownedStores = [];
    if (user.role === 'STORE_OWNER') {
      const stores = await Store.find({ ownerId: user._id }).lean();
      ownedStores = await Promise.all(
        stores.map(async (s) => {
          const ratingAgg = await Rating.aggregate([
            { $match: { storeId: s._id } },
            {
              $group: {
                _id: null,
                avgRating: { $avg: '$rating' },
                totalRatingsCount: { $sum: 1 },
              },
            },
          ]);

          const averageRating =
            ratingAgg.length > 0 ? parseFloat(ratingAgg[0].avgRating.toFixed(2)) : null;
          const ratingsCount = ratingAgg.length > 0 ? ratingAgg[0].totalRatingsCount : 0;

          return {
            id: s._id.toString(),
            name: s.name,
            email: s.email,
            address: s.address,
            averageRating,
            ratingsCount,
          };
        })
      );
    }

    return res.status(200).json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        ownedStores,
      },
    });
  } catch (error) {
    next(error);
  }
};
