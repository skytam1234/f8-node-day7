const { sendChangePasswordEmail } = require("../services/sendEmail.service");
const sendChangePasswordEmail = async (payload) => {
    await sendChangePasswordEmail(payload);
};
module.exports = sendChangePasswordEmail;
