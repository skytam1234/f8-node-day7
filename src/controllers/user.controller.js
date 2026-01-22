const userModel = require("../models/user.model");
const userService = require("../services/user.service");
const { ERROR_MESSAGES, HTTP_STATUS } = require("../config/constants");

const getAll = async (req, res) => {
    const page = +req.query.page || 1;
    const result = await userService.pagination(page);
    res.paginate(result);
};

const getOne = async (req, res) => {
    const user = await userModel.findOne(req.params.id);
    if (!user)
        return res.error(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    res.success(user);
};

module.exports = { getAll, getOne };
