"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNextcloudClient = createNextcloudClient;
const webdav_1 = require("webdav");
const constants_1 = require("../constants");
function createNextcloudClient(options) {
    const rootFolder = options.rootFolder ?? 'uploads';
    const webdavUrl = `${options.baseUrl}${constants_1.NEXTCLOUD_WEBDAV_SUFFIX}/${options.path}`;
    const ocsUrl = `${options.baseUrl}${constants_1.NEXTCLOUD_OCS_SUFFIX}`;
    const client = (0, webdav_1.createClient)(webdavUrl, {
        username: options.username,
        password: options.password,
    });
    return {
        client,
        ocsUrl,
        rootFolder,
    };
}
//# sourceMappingURL=nextcloud-client.util.js.map