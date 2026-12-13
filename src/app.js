import express from "express";
import { logger } from "./middleware/logger.js";
import todosRouter from "./routes/todos.js";

const app = express();

// 1. parse the body
app.use(express.json());

// 2. log every request
app.use(logger);

// 3. routes
app.get("/", (req, res) => {
  res.json({ message: "Todo API is running" });
});

app.use("/todos", todosRouter);

app.get("/boom", (req, res) => {
  throw new Error("Something broke");
});

// 4. 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// 5. error handler (always last, must have 4 arguments)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
