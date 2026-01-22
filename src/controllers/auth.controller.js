const jwt = require("jsonwebtoken");
const string = require("../utils/strings");
const secret = require("../config/jwt");
const userModel = require("../models/user.model");
const authService = require("../services/auth.service");
const {
    ACCESS_TOKEN_TTL_SECONDS,
    REFRESH_TOKEN_TTL_DAYS,
    HTTP_STATUS,
    ERROR_MESSAGES,
} = require("../config/constants");

const register = async (req, res) => {
    const { email, password } = req.body;
    if (email == void 0 || password == void 0) {
        return res.error("Unprocessable Entity", 422);
    }
    try {
        const [status, user] = await authService.register(email, password);
        return res.success(user, 201);
    } catch (error) {
        if (String(error).includes("Duplicate")) {
            res.error("Email da ton tai", HTTP_STATUS.CONFLICT);
        } else {
            throw error;
        }
    }
};
const responseWithToken = async (user) => {
    const access_token_ttl = ACCESS_TOKEN_TTL_SECONDS * 1000;
    const refresh_token_ttl = REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60;
    const payload = {
        sub: user.id,
        exp: Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000,
    };
    const token = jwt.sign(payload, secret.secret_auth);
    const refresh_token = string.createRandomString(32);
    const refresh_token_at = new Date(Date.now() + refresh_token_ttl * 1000);
    await userModel.updateRefreshToken(
        user.id,
        refresh_token,
        refresh_token_at,
    );
    const response = {
        access_token: token,
        access_token_ttl: access_token_ttl,
        refresh_token: refresh_token,
        refresh_token_ttl: refresh_token_ttl,
    };

    return response;
};
const login = async (req, res) => {
    const { email, password } = req.body;
    if (email == void 0 || password == void 0) {
        return res.error({ message: "Unprocessable Entity" }, 422);
    }
    const [status, user] = await authService.login(email, password);
    if (status === ERROR_MESSAGES.UNAUTHORIZED) {
        return res.error(
            { message: "Sai tài khoản hoặc mật khẩu" },
            HTTP_STATUS.UNAUTHORIZED,
        );
    }
    if (status === ERROR_MESSAGES.DATABASE_ERROR) {
        return res.error(
            ERROR_MESSAGES.DATABASE_ERROR,
            HTTP_STATUS.INTERNAL_SERVER_ERROR,
        );
    }

    const tokens = await responseWithToken(user);
    return res.success(user, 200, tokens);
};
const getCurrentUser = (req, res) => {
    const user = req.user;
    return res.success(user, 200);
};
const refreshToken = async (req, res) => {
    const refresh_token = req.body.refresh_token;
    const user = await userModel.findByRefreshToken(refresh_token);
    if (!user) {
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }
    const tokens = await responseWithToken(user);
    res.success(tokens);
};
const verifyEmail = async (req, res) => {
    const verify_token = req.body.token;
    let payload;
    try {
        payload = jwt.verify(verify_token, secret.secret_verified_email);
    } catch (error) {
        return res.error("Token không hợp lệ", HTTP_STATUS.UNAUTHORIZED);
    }
    if (payload.exp < Date.now()) {
        return res.error("TK hết hạn");
    }
    const user = await userModel.findOne(payload.sub);
    if (!user) {
        return res.error("User không tồn tại", HTTP_STATUS.NOT_FOUND);
    }
    if (user.verified_at) {
        res.error("Token da het han hoac khong hop le", 403);
        return;
    }
    await userModel.verifyEmail(payload.sub);
    return res.success("Thành công");
};
const changePassword = async (req, res) => {
    const user = req.user;
    const oldPassword = req.body.old_password;
    const newPassword = req.body.new_password;
    const confirmPassword = req.body.confirm_password;
    const [status, idUpdate] = await authService.changePassword(
        user,
        oldPassword,
        newPassword,
        confirmPassword,
    );
    if (status === ERROR_MESSAGES.UNAUTHORIZED) {
        return res.error(
            { message: ERROR_MESSAGES.UNAUTHORIZED },
            HTTP_STATUS.UNAUTHORIZED,
        );
    }
    if (status === ERROR_MESSAGES.DATABASE_ERROR) {
        return res.error(
            ERROR_MESSAGES.DATABASE_ERROR,
            HTTP_STATUS.INTERNAL_SERVER_ERROR,
        );
    }
    return res.success("success", 200);
};
const logout = async (req, res) => {
    const user = req.user;
    const accessToken = user.access_token;
    const [status] = await authService.logout(user, accessToken);
    if (status === "success") {
        return res.success({ message: "Đăng xuất thành công" });
    }
    if (status === ERROR_MESSAGES.UNAUTHORIZED) {
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }
    return res.error(
        ERROR_MESSAGES.DATABASE_ERROR,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
};
module.exports = {
    login,
    register,
    getCurrentUser,
    refreshToken,
    verifyEmail,
    logout,
    changePassword,
};
