const newestFirst = { createdAt: -1, _id: -1 };

function parsePage(query) {
  const { page = "1", limit = "10" } = query;
  const valid = (value, max) =>
    typeof value === "string" && /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= max;
  if (!valid(page, 1_000_000) || !valid(limit, 100)) return null;
  return { page: Number(page), limit: Number(limit) };
}

function requirePagination(req, res, next) {
  req.pagination = parsePage(req.query);
  if (!req.pagination) {
    return res.status(400).json({ message: "Page must be between 1 and 1000000 and limit between 1 and 100" });
  }
  next();
}

async function findPage(Model, filter, { page, limit }, sort = newestFirst) {
  const [data, total] = await Promise.all([
    Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Model.countDocuments(filter),
  ]);
  const totalPages = Math.ceil(total / limit);
  return {
    data,
    pagination: {
      currentPage: page, limit, totalProperties: total, totalPages,
      hasNextPage: page < totalPages, hasPrevPage: page > 1,
    },
  };
}

module.exports = { findPage, requirePagination, newestFirst };
