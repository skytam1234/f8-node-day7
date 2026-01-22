const pool = require("../config/database");

class User {
    async findAll(limit, offset) {
        const [rows] = await pool.query(
            `select * from users limit ? offset ?;`,
            [limit, offset],
        );
        return rows;
    }

    async count() {
        const [rows] = await pool.query("select count(*) as count from users;");
        return rows[0].count;
    }

    async findOne(id) {
        const [rows] = await pool.query(`select * from users where id = ? `, [
            id,
        ]);
        return rows[0];
    }

    async findByEmail(email) {
        const query = `select id, email,password from users where email = ?;`;
        const [rows] = await pool.query(query, [email]);
        return rows[0];
    }

    async updateRefreshToken(id, token, refresh_token_at) {
        const query =
            " update users set refresh_token= ? , refresh_token_at= ? where id= ?";
        const [{ affectedRows }] = await pool.query(query, [
            token,
            refresh_token_at,
            id,
        ]);
        return affectedRows;
    }
    async updatePassword(id, password) {
        const query = " update users set password= ?  where id= ?";
        const [{ affectedRows }] = await pool.query(query, [password, id]);
        return affectedRows;
    }
    async create(email, password) {
        const [{ insertId }] = await pool.query(
            `insert into users (email, password) values (?, ?)`,
            [email, password],
        );
        return insertId;
    }
    async search(query) {
        const [rows] = await pool.query(
            `select * from users where  email like ? `,
            [query],
        );
        return rows;
    }
    async findByRefreshToken(token) {
        const query =
            "select * from users where refresh_token = ? and refresh_token_at >= now();";
        const [rows] = await pool.query(query, [token]);
        return rows[0];
    }
    async verifyEmail(id) {
        const query = `update users set verified_at = now() where id = ?`;
        const [{ affectedRows }] = await pool.query(query, [id]);
        return affectedRows;
    }
}

module.exports = new User();
