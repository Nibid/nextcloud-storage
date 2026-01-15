import {Inject, Injectable } from '@nestjs/common';
import {createClient, WebDAVClient} from 'webdav';
import { STORAGE_OPTIONS } from './constants';
import type { StorageOptions } from './interfaces';
import { NEXTCLOUD_BASE_URL, NEXTCLOUD_WEBDAV_SUFFIX, NEXTCLOUD_OCS_SUFFIX } from './constants';

@Injectable()
export class StorageService {
    private readonly client: WebDAVClient;
     private readonly ocsUrl: string;

    constructor(
      @Inject(STORAGE_OPTIONS)
      private readonly options: StorageOptions)
      {
      const webdavUrl = `${NEXTCLOUD_BASE_URL}${NEXTCLOUD_WEBDAV_SUFFIX}/${this.options.path}`;  
      this.ocsUrl = `${NEXTCLOUD_BASE_URL}${NEXTCLOUD_OCS_SUFFIX}`;
      this.client = createClient(webdavUrl, {
      username: this.options.username,
      password: this.options.password,
    });  
    }

    
}
