const ROUTES = {
  HOME: "/",
  SIGN_IN: "/sign-in",
  SIGN_UP: "/sign-up",
  ADD_PRODUCT: "/product/add-product",
  PRODUCT: (id: String) => `/product/${id}`,
  PRODUCT_TYPE: (id: String) => `/productType/${id}`,
};

export default ROUTES;
