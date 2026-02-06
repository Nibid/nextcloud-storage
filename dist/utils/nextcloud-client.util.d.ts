import { WebDAVClient } from 'webdav';
import type { StorageOptions } from '../interfaces';
export interface NextcloudClientConfig {
    client: WebDAVClient;
    ocsUrl: string;
    rootFolder: string;
}
export declare function createNextcloudClient(options: StorageOptions): NextcloudClientConfig;
