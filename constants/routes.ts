const ROUTES = {
  HOME: "/",
  SIGN_IN: "/sign-in",
  SIGN_UP: "/sign-up",
  PRODUCT: (id: String) => `/product/${id}`,
  PRODUCT_TYPE: (id: String) => `/productType/${id}`,
};

export default ROUTES;
