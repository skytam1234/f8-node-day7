const { sendEmail } = require("../services/sendEmail.service");
const sendVerifyEmail = async (payload) => {
    await sendEmail(payload);
};
module.exports = sendVerifyEmail;
