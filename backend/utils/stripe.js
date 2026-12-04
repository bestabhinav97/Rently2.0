const { httpError } = require("./errors");
let client;
module.exports = () => {
  if (!process.env.STRIPE_SECRET_KEY) throw httpError(503, "Online payments are not configured");
  if (!client) client = require("stripe")(process.env.STRIPE_SECRET_KEY);
  return client;
};
