const secret = require("../config/jwt");
const { ERROR_MESSAGES, HTTP_STATUS } = require("../config/constants");
const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const revokedTokenModel = require("../models/revokedToken.model");

const authRequired = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }
    const accessToken = authHeader.replace("Bearer ", "").trim();
    if (!accessToken) {
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }

    const tokenParts = accessToken.split(".");
    if (tokenParts.length !== 3) {
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }
    const payload = jwt.verify(accessToken, secret.secret_auth);
    const revoked_token = await revokedTokenModel.findByToken(accessToken);
    if (revoked_token)
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    if (!payload.exp || payload.exp < Date.now()) {
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }
    const currentUser = await userModel.findOne(payload.sub);
    if (!currentUser) {
        return res.error(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }
    currentUser.access_token = accessToken;
    req.user = currentUser;
    next();
};

module.exports = authRequired;
