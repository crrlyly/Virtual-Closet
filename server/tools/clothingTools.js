// Actual functions that query MySql
import db from "../config/db.js";


export async function searchClothing(uid, filters = {}) {
  const {
    category,
    subcategory,
    styles,
    colors,
    excludeColors,
    pattern,
    fit,
    sleeveLength,
    limit = 10,
    offset = 0,
  } = filters;

  let query = `SELECT cid, category, subcategory, styles, colors, pattern, fit, sleeveLength FROM clothing WHERE uid = ?`;

  const params = [uid];

  if (category) {
    query += " AND category = ?";
    params.push(category);
  }

  if (subcategory) {
    query += " AND subcategory = ?";
    params.push(subcategory);
  }

  if (styles?.length) {
    query += " AND JSON_OVERLAPS(styles, ?)";
    params.push(JSON.stringify(styles));
  }

  if (colors?.length) {
    query += " AND JSON_OVERLAPS(colors, ?)";
    params.push(JSON.stringify(colors));
  }

  if (excludeColors?.length) {
    query += " AND NOT JSON_OVERLAPS(colors, ?)";
    params.push(JSON.stringify(excludeColors));
  }

  if (pattern) {
    query += " AND patter = ?";
    params.push(pattern);
  }

  if (fit) {
    query += " AND fit = ?";
    params.push(fit);
  }

  if (sleeveLength) {
    query += " AND sleeveLength = ?";
    params.push(sleeveLength);
  }

  // Prevent excessively large queries
  const safeLimit = Number.isInteger(limit)
    ? Math.min(Math.max(limit, 1), 20)
    : 10;

  const safeOffset = Number.isInteger(offset) ? Math.max(offset, 0) : 0;

  query += " ORDER BY cid ASC LIMIT ? OFFSET ?";
  params.push(safeLimit, safeOffset);

  const [rows] = await db.execute(query, params);

  return rows;
}
