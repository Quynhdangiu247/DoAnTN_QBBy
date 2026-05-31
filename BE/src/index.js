import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import { createServer } from "http";
import { Server } from "socket.io";

import { connectDB } from "./config/database.js";
import { cloudinaryConfig } from "./config/cloudinary.js";
import { setIO } from "./config/socket.js";
import routerAdmin from "./routes/admin/index.route.js";
import routerClient from "./routes/client/index.route.js";
import paymentRouter from "./routes/client/payment.route.js";

dotenv.config();
cloudinaryConfig();

// ✅ 1. tạo app trước
const app = express();

// ✅ 2. tạo http server từ app
const httpServer = createServer(app);

// ✅ 3. tạo socket server
const io = new Server(httpServer, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:5500",
      "http://localhost:3001",
    ],
    credentials: true,
  },
});

// ✅ 3.5 gán io vào singleton để controller dùng getIO()
setIO(io);

// ✅ 4. connect DB
await connectDB();

// ✅ 5. middleware
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5500",
    "http://localhost:3001",
  ],
  credentials: true,
}));

app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// ✅ 6. socket events
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join_kitchen", () => {
    socket.join("kitchen");
    console.log("Joined kitchen");
  });

  socket.on("join_table", (tableId) => {
    socket.join(`table_${tableId}`);
    console.log("Joined table:", tableId);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// ✅ 7. routes
routerAdmin(app);
routerClient(app);
app.use("/payment", paymentRouter);

// ✅ 8. listen
const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});