import {Inject, Injectable } from '@nestjs/common';
import {createClient, WebDAVClient} from 'webdav';
import { STORAGE_OPTIONS } from './constants';
import type { StorageOptions } from './interfaces';
import { NEXTCLOUD_BASE_URL, NEXTCLOUD_WEBDAV_SUFFIX, NEXTCLOUD_OCS_SUFFIX } from './constants';
import { Logger } from '@nestjs/common';
import axios from 'axios';
import { OCS_SHARE_TYPE_PUBLIC, OCS_PERMISSION_READ, OCS_RESPONSE_FORMAT } from './constants';


@Injectable()
export class StorageService {
    private readonly client: WebDAVClient;
     private readonly ocsUrl: string;
      private readonly logger = new Logger(StorageService.name);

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

    /**
   * 1. Uploads a file/image to Nextcloud
   * @param fileName - The name of the file (e.g., 'profile-123.jpg')
   * @param buffer - The file data
   */
  async uploadFile(fileName: string, buffer: Buffer): Promise<void> {
    try {
      await this.client.putFileContents(`/${fileName}`, buffer);
    } catch (error) {
      this.logger.error(`Upload failed for ${fileName}: ${error.message}`);
      throw new Error('Could not upload file to storage');
    }
  }

  async getPublicUrl(fileName:string){
    return this.createShare(fileName);
  }

  private async createShare(fileName:string){
    try {
      const response = await axios.post(
        `${this.ocsUrl}?format=${OCS_RESPONSE_FORMAT}`,
        {
          path: '/' + fileName,
          shareType: OCS_SHARE_TYPE_PUBLIC,
          permissions: OCS_PERMISSION_READ,
        },
        {
          auth: {
            username: this.options.username,
            password: this.options.password,
          },
          headers: { 
            'OCS-APIRequest': 'true',
            'Content-Type': 'application/json' 
          },
        },
      );

      const ocsData = response.data.ocs.data;
      
      if (!ocsData || !ocsData.url) {
        throw new Error('OCS Response missing URL');
      }

     const suffix = this.getShareSuffix(fileName);
     return `${ocsData.url}${suffix}`;
   
    } catch (error) {
      this.logger.error(`Failed to create share: ${error.message}`);
      throw new Error('Could not create share');
    }
  }
    
  private getShareSuffix(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase();

  if (ext === 'gif') {
    return '/download';
  }

  return '/preview';
}

}
