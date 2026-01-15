import type { StorageOptions } from './interfaces';
export declare class StorageService {
    private readonly options;
    private readonly client;
    private readonly ocsUrl;
    private readonly logger;
    constructor(options: StorageOptions);
    uploadFile(fileName: string, buffer: Buffer): Promise<void>;
    getPublicUrl(fileName: string): Promise<string>;
    private createShare;
}
