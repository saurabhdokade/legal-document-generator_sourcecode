
const express = require("express");

const router = express.Router();

const {
  generateDocument,
  healthCheck
} = require("../controllers/documentController");

router.get("/health", healthCheck);

router.post("/generate", generateDocument);

module.exports = router;
