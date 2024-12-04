const ROUTES = {
  HOME: "/",
  SIGN_IN: "/sign-in",
  SIGN_UP: "/sign-up",
  ADD_PRODUCT: "/product/add-product",
  PROFILE: "/profile",
  PRODUCT: (id: String) => `/product/${id}`,
  PRODUCT_TYPE: (id: String) => `/productType/${id}`,
  ADMIN_SIGN_IN_WITH_OAUTH: "admin-signin-with-oauth",
};

export default ROUTES;
