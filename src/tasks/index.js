const fs = require("fs");
const path = "src/tasks";
const postfix = ".task.js";

const entries = fs.readdirSync(path).filter((task) => task.endsWith(postfix));
const taskMap = entries.reduce((obj, fileName) => {
    return {
        ...obj,
        [fileName.replace(postfix, "")]: require(`./${fileName}`),
    };
}, {});
module.exports = taskMap;
