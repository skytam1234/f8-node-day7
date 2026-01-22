require("dotenv").config();
const tasks = require("./src/tasks");
require("./src/config/database");
const queueModel = require("./src/models/queue.model");
const sleep = require("./src/utils/sleep");
(async () => {
    while (true) {
        console.log(tasks);
        const job = await queueModel.findOnePending();
        if (job) {
            const type = job.type;
            const payload = JSON.parse(job.payload);
            try {
                console.log(`Job: "${type}" is processing...`);
                await queueModel.updateStatus(job.id, "INPROGRESS");

                const handler = tasks[type];
                if (!handler) {
                    throw new Error(`Khong co task xu ly cho: "${type}"`);
                }

                await handler(payload);

                await queueModel.updateStatus(job.id, "COMPLETED");

                console.log(`Job: "${type}" is processed`);
            } catch (error) {
                await queueModel.updateStatus(job.id, "FAILED");
            }
        }
        await sleep(1000);
    }
})();
