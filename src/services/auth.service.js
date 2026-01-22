const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { BCRYPT_SALT_ROUNDS, ERROR_MESSAGES } = require("../config/constants");
const userModel = require("../models/user.model");
const secret = require("../config/jwt");
const revokedTokenModel = require("../models/revokedToken.model");
const QueueService = require("./queue.service");
class AuthService {
    async register(email, password) {
        const passwordEncode = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
        const insert_id = await userModel.create(email, passwordEncode);
        const user = await userModel.findOne(insert_id);
        user.password = undefined;
        const job = { type: "sendVerificationEmail", payload: user };
        await QueueService.push(job);
        return [null, user];
    }
    async login(email, password) {
        try {
            const user = await userModel.findByEmail(email);
            if (!user) {
                return [ERROR_MESSAGES.UNAUTHORIZED, null];
            }
            const isLogin = await bcrypt.compare(password, user.password);

            if (!isLogin) return [ERROR_MESSAGES.UNAUTHORIZED, null];
            user.password = undefined;
            return ["success", user];
        } catch (error) {
            return [ERROR_MESSAGES.DATABASE_ERROR, null];
        }
    }
    async changePassword(user, oldPassword, newPassword, confirmPassword) {
        try {
            const isPassword = await bcrypt.compare(oldPassword, user.password);
            if (!isPassword) return [ERROR_MESSAGES.UNAUTHORIZED, null];
            if (
                !newPassword ||
                !confirmPassword ||
                newPassword !== confirmPassword
            )
                return ["Validation", null];
            const newPasswordHash = await bcrypt.hash(
                newPassword,
                BCRYPT_SALT_ROUNDS,
            );
            const affectedRows = await userModel.updatePassword(
                user.id,
                newPasswordHash,
            );
            user.password = undefined;
            const job = { type: "sendPasswordChangeEmail", payload: user };
            await QueueService.push(job);
            return ["success", affectedRows];
        } catch (error) {
            return [ERROR_MESSAGES.DATABASE_ERROR, null];
        }
    }
    async logout(user, token) {
        try {
            const payload = jwt.verify(token, secret.secret_auth);
            if (!payload.exp || payload.exp < Date.now())
                return [ERROR_MESSAGES.UNAUTHORIZED, null];
            await revokedTokenModel.create(token, payload.exp);
            const affectedRows = await userModel.updateRefreshToken(
                user.id,
                null,
                null,
            );

            return ["success", null];
        } catch (error) {
            return [ERROR_MESSAGES.DATABASE_ERROR, null];
        }
    }
}
module.exports = new AuthService();
