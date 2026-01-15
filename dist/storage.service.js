"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const webdav_1 = require("webdav");
const constants_1 = require("./constants");
const constants_2 = require("./constants");
const common_2 = require("@nestjs/common");
const axios_1 = require("axios");
const constants_3 = require("./constants");
let StorageService = StorageService_1 = class StorageService {
    constructor(options) {
        this.options = options;
        this.logger = new common_2.Logger(StorageService_1.name);
        const webdavUrl = `${constants_2.NEXTCLOUD_BASE_URL}${constants_2.NEXTCLOUD_WEBDAV_SUFFIX}/${this.options.path}`;
        this.ocsUrl = `${constants_2.NEXTCLOUD_BASE_URL}${constants_2.NEXTCLOUD_OCS_SUFFIX}`;
        this.client = (0, webdav_1.createClient)(webdavUrl, {
            username: this.options.username,
            password: this.options.password,
        });
    }
    async uploadFile(fileName, buffer) {
        try {
            await this.client.putFileContents(`/${fileName}`, buffer);
        }
        catch (error) {
            this.logger.error(`Upload failed for ${fileName}: ${error.message}`);
            throw new Error('Could not upload file to storage');
        }
    }
    async getPublicUrl(fileName) {
        return this.createShare(fileName);
    }
    async createShare(fileName) {
        try {
            const response = await axios_1.default.post(`${this.ocsUrl}?format=${constants_3.OCS_RESPONSE_FORMAT}`, {
                path: '/' + fileName,
                shareType: constants_3.OCS_SHARE_TYPE_PUBLIC,
                permissions: constants_3.OCS_PERMISSION_READ,
            }, {
                auth: {
                    username: this.options.username,
                    password: this.options.password,
                },
                headers: {
                    'OCS-APIRequest': 'true',
                    'Content-Type': 'application/json'
                },
            });
            const ocsData = response.data.ocs.data;
            if (!ocsData || !ocsData.url) {
                throw new Error('OCS Response missing URL');
            }
            return `${ocsData.url}/preview`;
        }
        catch (error) {
            this.logger.error(`Failed to create share: ${error.message}`);
            throw new Error('Could not create share');
        }
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(constants_1.STORAGE_OPTIONS)),
    __metadata("design:paramtypes", [Object])
], StorageService);
//# sourceMappingURL=storage.service.js.map