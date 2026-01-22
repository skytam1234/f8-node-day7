const transporter = require("../config/nodemailer");
const secret = require("../config/jwt");
const jwt = require("jsonwebtoken");

async function sendEmail(user) {
    const payload = {
        sub: user.id,
        exp: Date.now() + 60 * 60 * 1000,
    };
    const token = jwt.sign(payload, secret.secret_verified_email);

    const info = await transporter.sendMail({
        from: '"SerVer" <skytam1234@gmail.com>',
        to: user.email,
        subject: "verify email",
        html: `<p><a href="http://localhost:5173?token=${token}">Click here!</a></p>`, // HTML version of the message
    });
}
async function sendChangePasswordEmail(user) {
    const info = await transporter.sendMail({
        from: '"SerVer" <skytam1234@gmail.com>',
        to: user.email,
        subject: "Change password email",
        html: `<p>Mật khẩu vừa được đổi từ lúc ${Date.now()}</p>`, // HTML version of the message
    });
}
module.exports = { sendChangePasswordEmail, sendEmail };
