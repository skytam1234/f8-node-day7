const pool = require("../config/database");
class RevokedToken {
    async create(token, expire_at) {
        const [{ insertId }] = await pool.query(
            `insert into revoked_tokens ( token , expire_at ) values ( ? , ? ) `,
            [token, expire_at],
        );
        return insertId;
    }

    async findByToken(token) {
        const query = `select id, token,expire_at from revoked_tokens where token = ?;`;
        const [rows] = await pool.query(query, [token]);
        return rows[0];
    }
}
module.exports = new RevokedToken();
