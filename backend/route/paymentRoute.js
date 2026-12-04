const router=require("express").Router();
const auth=require("../middlewear/authMiddlewear"), c=require("../controller/paymentController");
router.use(auth.requireAuth,auth.requireRole("tenant"),require("../middlewear/validateRequest"));
router.post("/pay-rent",c.payRent);
router.get("/checkout-status",c.getCheckoutStatus);
router.post("/cancel-checkout",c.cancelCheckout);
module.exports=router;
