const { httpError } = require("./errors");
function scalar(value, name, max = 120) {
  if (value === undefined || value === "") return "";
  if (typeof value !== "string" || value.length > max) throw httpError(400, `Invalid ${name}`);
  return value.trim();
}
function option(value, name, choices) {
  const selected = scalar(value, name);
  if (selected && !choices.includes(selected)) throw httpError(400, `Invalid ${name}`);
  return selected;
}
function paging(query) {
  const integer = (value, fallback, max) => {
    if (value === undefined) return fallback;
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value) || Number(value) > max) throw httpError(400, "Invalid pagination");
    return Number(value);
  };
  return { page: integer(query.page, 1, 100000), limit: integer(query.limit, 20, 100) };
}
const literalRegex = text => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
module.exports = { scalar, option, paging, literalRegex };
