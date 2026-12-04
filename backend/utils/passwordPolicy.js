const message = "Password needs 8-72 characters, uppercase, lowercase, a number and a symbol";
const validPassword = (password) => typeof password === "string"
  && Buffer.byteLength(password, "utf8") <= 72
  && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/.test(password);
module.exports = { validPassword, message };
