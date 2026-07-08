// Turns a plain password into scrambled text (a "hash") so we never store
// or compare real passwords directly. Each user gets their own random
// "salt" mixed in, so even two people with the same password get totally
// different scrambled results.

const crypto = require("node:crypto");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

function verifyPassword(password, hash, salt) {
  const attempt = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(attempt, "hex"));
}

module.exports = { hashPassword, verifyPassword };
