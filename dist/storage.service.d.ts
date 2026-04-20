import type { StorageOptions } from './interfaces';
export declare class StorageService {
    private readonly options;
    private readonly client;
    private readonly ocsUrl;
    private readonly logger;
    private readonly rootFolder;
    constructor(options: StorageOptions);
    uploadFile(fileName: string, buffer: Buffer, folder?: string): Promise<string>;
    getPublicUrl(relativePath: string): Promise<string>;
    listFiles(folder?: string): Promise<import("webdav").FileStat[]>;
    getFileBuffer(relativePath: string): Promise<Buffer>;
    deleteFile(relativePath: string): Promise<void>;
    deleteFiles(relativePaths: string[]): Promise<void>;
    private ensureDirectoryExists;
    private getShareSuffix;
}
