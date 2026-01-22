const express = require("express");
const {
    register,
    login,
    getCurrentUser,
    refreshToken,
    verifyEmail,
    logout,
    changePassword,
} = require("../controllers/auth.controller");
const authRequired = require("../middlewares/authRequired");
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authRequired, getCurrentUser);
router.post("/refresh_token", refreshToken);
router.post("/verifyEmail", verifyEmail);
router.post("/logout", authRequired, logout);
router.post("/change-password", authRequired, changePassword);
module.exports = router;
