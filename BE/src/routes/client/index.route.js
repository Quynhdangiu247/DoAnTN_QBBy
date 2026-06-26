import productClientRouter from "./product.route.js";
import categoryClientRouter from "./category.route.js";
import toppingClientRouter from "./topping.route.js";
import tableClientRouter from "./table.route.js";
import orderClientRouter from "./order.route.js";
import newsClientRouter from "./news.route.js";
import contactClientRouter from "./contact.route.js";

const routerClient = (app) => {
  app.use("/client/product", productClientRouter);
  app.use("/client/category", categoryClientRouter);
  app.use("/client/topping", toppingClientRouter);
  app.use("/client/table", tableClientRouter);
  app.use("/client/order", orderClientRouter);
  app.use("/client/news", newsClientRouter);
  app.use("/client/contact", contactClientRouter)
};

export default routerClient;
