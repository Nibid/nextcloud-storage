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
const axios_1 = require("axios");
const nextcloud_client_util_1 = require("./utils/nextcloud-client.util");
const constants_1 = require("./constants");
const constants_2 = require("./constants");
let StorageService = StorageService_1 = class StorageService {
    constructor(options) {
        this.options = options;
        this.logger = new common_1.Logger(StorageService_1.name);
        const { client, ocsUrl, rootFolder } = (0, nextcloud_client_util_1.createNextcloudClient)(options);
        this.client = client;
        this.ocsUrl = ocsUrl;
        this.rootFolder = rootFolder;
    }
    async uploadFile(fileName, buffer, folder = 'misc') {
        const dirPath = `/${this.rootFolder}/${folder}`;
        const filePath = `${dirPath}/${fileName}`;
        try {
            await this.ensureDirectoryExists(dirPath);
            await this.client.putFileContents(filePath, buffer);
            return `${folder}/${fileName}`;
        }
        catch (error) {
            this.logger.error(`Upload failed (${filePath}): ${error.message}`, error.stack);
            throw new Error('Could not upload file to storage');
        }
    }
    async getPublicUrl(relativePath) {
        try {
            const fullPath = `/${this.rootFolder}/${relativePath}`;
            const response = await axios_1.default.post(`${this.ocsUrl}?format=${constants_2.OCS_RESPONSE_FORMAT}`, {
                path: fullPath,
                shareType: constants_2.OCS_SHARE_TYPE_PUBLIC,
                permissions: constants_2.OCS_PERMISSION_READ,
            }, {
                auth: {
                    username: this.options.username,
                    password: this.options.password,
                },
                headers: {
                    'OCS-APIRequest': 'true',
                },
            });
            const url = response.data?.ocs?.data?.url;
            if (!url) {
                throw new Error('OCS response missing URL');
            }
            return `${url}${this.getShareSuffix(relativePath)}`;
        }
        catch (error) {
            this.logger.error(`Public URL generation failed (${relativePath}): ${error.message}`, error.stack);
            throw new Error('Could not generate public URL');
        }
    }
    async listFiles(folder = '') {
        const path = `/${this.rootFolder}/${folder}`;
        try {
            return await this.client.getDirectoryContents(path, {
                deep: false,
            });
        }
        catch (error) {
            this.logger.error(`Failed to list files (${path}): ${error.message}`, error.stack);
            throw new Error('Could not fetch files');
        }
    }
    async getFileBuffer(relativePath) {
        const fullPath = `/${this.rootFolder}/${relativePath}`;
        try {
            return (await this.client.getFileContents(fullPath, {
                format: 'binary',
            }));
        }
        catch (error) {
            const message = error?.message || 'Unknown error';
            this.logger.error(`Failed to fetch file (${relativePath}): ${message}`, error?.stack);
            throw new Error('Could not fetch file from storage');
        }
    }
    async deleteFile(relativePath) {
        const fullPath = `/${this.rootFolder}/${relativePath}`;
        try {
            const exists = await this.client.exists(fullPath);
            if (!exists) {
                throw new Error(`File not found: ${relativePath}`);
            }
            await this.client.deleteFile(fullPath);
        }
        catch (error) {
            const message = error?.message || 'Unknown error';
            this.logger.error(`Failed to delete file (${relativePath}): ${message}`, error?.stack);
            throw new Error('Could not delete file from storage');
        }
    }
    async deleteFiles(relativePaths) {
        try {
            await Promise.all(relativePaths.map((path) => this.deleteFile(path)));
        }
        catch (error) {
            this.logger.error(`Bulk delete failed: ${error.message}`, error.stack);
            throw new Error('Could not delete some files');
        }
    }
    async ensureDirectoryExists(path) {
        const exists = await this.client.exists(path);
        if (!exists) {
            try {
                await this.client.createDirectory(path, { recursive: true });
            }
            catch (error) {
                if (!error?.message?.includes('409')) {
                    throw error;
                }
            }
        }
    }
    getShareSuffix(filePath) {
        const ext = filePath.split('.').pop()?.toLowerCase();
        const previewable = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];
        const downloadOnly = [
            'xls',
            'xlsx',
            'csv',
            'doc',
            'docx',
            'ppt',
            'pptx',
        ];
        if (previewable.includes(ext)) {
            return '/preview';
        }
        return '/download';
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(constants_1.STORAGE_OPTIONS)),
    __metadata("design:paramtypes", [Object])
], StorageService);
//# sourceMappingURL=storage.service.js.map