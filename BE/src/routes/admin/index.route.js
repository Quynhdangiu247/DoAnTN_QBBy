import categoryRouter from "./category.route.js";
import authRouter from "./auth.route.js";
import toppingRouter from "./topping.routes.js";
import productRouter from "./product.route.js";
import tableRouter from "./table.route.js";
import orderRouter from "./order.route.js";
import newsRouter from "./news.route.js";
import contactRouter from "./contact.route.js";

const routerAdmin = (app) => {
  app.use("/category", categoryRouter);
  app.use("/auth", authRouter);
  app.use("/topping", toppingRouter);
  app.use("/product", productRouter);
  app.use("/table", tableRouter);
  app.use("/order", orderRouter);
  app.use("/news",newsRouter );
  app.use("/contact", contactRouter);
};

export default routerAdmin;