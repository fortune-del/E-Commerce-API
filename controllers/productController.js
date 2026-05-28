const Product = require('../models/Product');

// ─── Helper ────────────────────────────────────────────────────────────────
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ─── @desc    Get all products (with filtering, sorting, pagination, search)
// ─── @route   GET /api/products
// ─── @access  Public
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    search, category, brand, minPrice, maxPrice,
    inStock, isFeatured, sort, page = 1, limit = 12,
  } = req.query;

  const filter = { isActive: true };

  // Full-text search
  if (search) {
    filter.$text = { $search: search };
  }

  // Filters
  if (category) filter.category = category;
  if (brand) filter.brand = new RegExp(brand, 'i');
  if (isFeatured === 'true') filter.isFeatured = true;
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  // Sorting
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1 },
    popular: { numReviews: -1 },
  };
  const sortOption = sortMap[sort] || { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(filter);

  const products = await Product.find(filter)
    .sort(sortOption)
    .skip(skip)
    .limit(Number(limit))
    .select('-reviews')
    .lean();

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    totalPages: Math.ceil(total / Number(limit)),
    currentPage: Number(page),
    data: products,
  });
});

// ─── @desc    Get single product by ID or slug
// ─── @route   GET /api/products/:id
// ─── @access  Public
exports.getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = id.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: id }
    : { slug: id };

  const product = await Product.findOne(query).populate('reviews.user', 'name avatar');

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  res.status(200).json({ success: true, data: product });
});

// ─── @desc    Create product
// ─── @route   POST /api/products
// ─── @access  Admin
exports.createProduct = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user._id;
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, message: 'Product created', data: product });
});

// ─── @desc    Update product (full update)
// ─── @route   PUT /api/products/:id
// ─── @access  Admin
exports.updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, message: 'Product updated', data: product });
});

// ─── @desc    Partial update product
// ─── @route   PATCH /api/products/:id
// ─── @access  Admin
exports.patchProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  res.status(200).json({ success: true, message: 'Product partially updated', data: product });
});

// ─── @desc    Delete product (soft delete)
// ─── @route   DELETE /api/products/:id
// ─── @access  Admin
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  // Soft delete: set isActive to false
  await Product.findByIdAndUpdate(req.params.id, { isActive: false });

  res.status(200).json({ success: true, message: 'Product deleted (soft)' });
});

// ─── @desc    Hard delete product (permanent)
// ─── @route   DELETE /api/products/:id/permanent
// ─── @access  Admin
exports.hardDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  res.status(200).json({ success: true, message: 'Product permanently deleted' });
});

// ─── @desc    Add product review
// ─── @route   POST /api/products/:id/reviews
// ─── @access  Protected
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    return res.status(400).json({ success: false, message: 'Product already reviewed' });
  }

  product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment });
  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;

  await product.save();
  res.status(201).json({ success: true, message: 'Review added', data: product.reviews });
});

// ─── @desc    Delete a review
// ─── @route   DELETE /api/products/:id/reviews/:reviewId
// ─── @access  Protected (own review) or Admin
exports.deleteReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const review = product.reviews.id(req.params.reviewId);

  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found' });
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  review.deleteOne();
  product.numReviews = product.reviews.length;
  product.rating = product.reviews.length
    ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length
    : 0;

  await product.save();
  res.status(200).json({ success: true, message: 'Review deleted' });
});

// ─── @desc    Bulk update products
// ─── @route   PATCH /api/products/bulk
// ─── @access  Admin
exports.bulkUpdate = asyncHandler(async (req, res) => {
  const { ids, update } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, message: 'Provide an array of product IDs' });
  }

  const result = await Product.updateMany({ _id: { $in: ids } }, { $set: update });

  res.status(200).json({
    success: true,
    message: `${result.modifiedCount} products updated`,
    data: result,
  });
});

// ─── @desc    Get product stats
// ─── @route   GET /api/products/stats
// ─── @access  Admin
exports.getProductStats = asyncHandler(async (req, res) => {
  const stats = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
        totalStock: { $sum: '$stock' },
        avgRating: { $avg: '$rating' },
      },
    },
    { $sort: { count: -1 } },
  ]);

  const totals = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        totalStock: { $sum: '$stock' },
        avgPrice: { $avg: '$price' },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: { byCategory: stats, totals: totals[0] },
  });
});
