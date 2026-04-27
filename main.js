import app from "./utils/server.js";
import { connectDB } from "./utils/db.js";

const PORT = process.env.PORT || 3000;

// Start server first (optional)
app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});

// Connect to MongoDB separately
connectDB();
