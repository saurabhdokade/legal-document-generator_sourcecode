// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");
// const documentRoutes = require("./routes/documentRoutes");

// const app = express();
// const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
//   .split(",").map(value => value.trim());

// app.use(cors({
//   origin(origin, callback) {
//     if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
//     return callback(new Error("CORS: origin not allowed"));
//   }
// }));
// app.use(express.json({ limit: "2mb" }));

// app.get("/", (_req, res) => res.json({
//   success: true,
//   message: "Legal Document Generator API is running"
// }));
// app.use("/api/documents", documentRoutes);

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, "0.0.0.0", () => console.log(`API listening on ${PORT}`));

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const documentRoutes = require("./routes/documentRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Legal Document Generator API is running"
  });
});

app.use("/api/documents", documentRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
