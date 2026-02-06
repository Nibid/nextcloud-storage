import { createClient, WebDAVClient } from 'webdav';
import {
  NEXTCLOUD_WEBDAV_SUFFIX,
  NEXTCLOUD_OCS_SUFFIX,
} from '../constants';
import type { StorageOptions } from '../interfaces';

export interface NextcloudClientConfig {
  client: WebDAVClient;
  ocsUrl: string;
  rootFolder: string;
}

export function createNextcloudClient(
  options: StorageOptions,
): NextcloudClientConfig {
  const rootFolder = options.rootFolder ?? 'uploads';

  const webdavUrl = `${options.baseUrl}${NEXTCLOUD_WEBDAV_SUFFIX}/${options.path}`;
  const ocsUrl = `${options.baseUrl}${NEXTCLOUD_OCS_SUFFIX}`;

  const client = createClient(webdavUrl, {
    username: options.username,
    password: options.password,
  });

  return {
    client,
    ocsUrl,
    rootFolder,
  };
}
