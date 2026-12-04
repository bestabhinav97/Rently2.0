const { uploadLimit } = require("../utils/deploymentConfig");

function createBufferedUploadLimit(max = uploadLimit()) {
  let active = 0;
  return (req, res, next) => {
    if (!max) return next(); // Existing local-development behavior.
    if (active >= max) {
      res.set("Retry-After", "5");
      return res.status(503).json({ success: false, message: "Uploads are busy. Please retry in a few seconds." });
    }
    active++;
    let released = false;
    const release = () => {
      if (!released) { released = true; active--; }
      res.off("finish", release);
      res.off("close", release);
    };
    res.once("finish", release);
    res.once("close", release);
    next();
  };
}

// Shared across private documents and maintenance routes; acquire before Multer.
module.exports = createBufferedUploadLimit();
module.exports.createBufferedUploadLimit = createBufferedUploadLimit;
