
// const express = require("express");

// const router = express.Router();

// const {
//   generateDocument,
//   healthCheck
// } = require("../controllers/documentController");

// router.get("/health", healthCheck);

// router.post("/generate", generateDocument);

// module.exports = router;


const express = require("express");

const router = express.Router();

const {
  generateCompanyNameChangeDocuments
} = require("../controllers/documentController");

// Generate all four company name change documents
router.post(
  "/generate-company-name-change",
  generateCompanyNameChangeDocuments
);

module.exports = router;
