// ══════════════════════════════════════════════════════════════
// TransitOps – Pagination & Query Helpers
// ══════════════════════════════════════════════════════════════

/**
 * Parse pagination params from query string.
 * @param {object} query - req.query
 * @returns {{ page: number, limit: number, skip: number }}
 */
const paginate = (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * Build sort object from query string.
 * @param {string} sortBy - e.g. "createdAt" or "-createdAt,name"
 * @returns {object} Mongoose sort object
 */
const buildSort = (sortBy = '-createdAt') => {
  const sort = {};
  sortBy.split(',').forEach((field) => {
    const key = field.startsWith('-') ? field.slice(1) : field;
    sort[key] = field.startsWith('-') ? -1 : 1;
  });
  return sort;
};

/**
 * Build a Mongoose filter from query params.
 * Supports: search (text), field=value, min/max ranges.
 */
const buildFilter = (query = {}, searchableFields = []) => {
  const filter = {};
  const { search, min, max, ...rest } = query;

  // Text search across multiple fields
  if (search && searchableFields.length) {
    filter.$or = searchableFields.map((f) => ({
      [f]: { $regex: search, $options: 'i' },
    }));
  }

  // Direct equality / range filters
  Object.entries(rest).forEach(([key, value]) => {
    if (value === undefined || value === '') return;
    if (key === 'page' || key === 'limit' || key === 'sortBy') return;

    // Range filters (e.g. minOdometer, maxOdometer)
    if (key.startsWith('min')) {
      const field = key.replace('min', '');
      filter[field] = filter[field] || {};
      filter[field].$gte = parseFloat(value);
    } else if (key.startsWith('max')) {
      const field = key.replace('max', '');
      filter[field] = filter[field] || {};
      filter[field].$lte = parseFloat(value);
    } else {
      filter[key] = value;
    }
  });

  return filter;
};

module.exports = { paginate, buildSort, buildFilter };
