import LayoutDefault from "../LayoutDefault";
import Products from "../pages/Products";
import Login from "../pages/Auth/login";
import PrivateRoute from "../components/PrivateRoute";
import Category from "../pages/Category";
import Topping from "../pages/Topping";
import CreateProduct from "../pages/Products/createProduct";
import Tables from "../pages/Tables";
import Kiosk from "../pages/Kiosk";
import ProcessOrder from "../pages/ProcessOrder";
import News from "../pages/News";
import CreateNews from "../pages/News/create";
import EditNews from "../pages/News/edit";
import DeleteNews from "../pages/News/delete";



export const routes = [
  {
    path: "/",
    element: (
      <PrivateRoute allowedRoles={["admin"]}>
        <LayoutDefault />
      </PrivateRoute>
    ),
    children: [
      {
        path: "products",
        element: <Products />,
      },
      {
        path: "products/create",
        element: <CreateProduct />,
      },
      {
        path: "products/edit/:id",
        element: <CreateProduct />,
      },
      {
        path: "categories",
        element: <Category />,
      },
      {
        path: "toppings",
        element: <Topping />,
      },
      {
        path: "tables",
        element: <Tables />,
      },
      {
        path: "news",
        element: <News />,
      },
      {
        path: "news/create",
        element: <CreateNews />,
      },
      {
        path: "news/edit/:id",
        element: <EditNews />,
      },
      {
        path: "news/delete/:id",
        element: <DeleteNews />,
      },

    ],
  },

  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/kiosk",
    element: (
      <PrivateRoute allowedRoles={["staff"]}>
        <Kiosk />
      </PrivateRoute>
    ),
  },
  {
    path: "/kiosk/process-order",
    element: (
      <PrivateRoute allowedRoles={["staff"]}>
        <ProcessOrder />
      </PrivateRoute>
    ),
  },
];