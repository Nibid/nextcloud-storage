import { Inject, Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { WebDAVClient } from 'webdav';

import { createNextcloudClient } from './utils/nextcloud-client.util';
import { STORAGE_OPTIONS } from './constants';
import {
  OCS_PERMISSION_READ,
  OCS_RESPONSE_FORMAT,
  OCS_SHARE_TYPE_PUBLIC,
} from './constants';
import type { StorageOptions } from './interfaces';

/**
 * Service for interacting with Nextcloud storage via WebDAV and OCS API.
 * Provides methods to upload files, generate public share URLs, and list directory contents.
 *
 * @class StorageService
 */
@Injectable()
export class StorageService {
  private readonly client: WebDAVClient;
  private readonly ocsUrl: string;
  private readonly logger = new Logger(StorageService.name);
  private readonly rootFolder: string;

  constructor(
    @Inject(STORAGE_OPTIONS)
    private readonly options: StorageOptions,
  ) {
    const { client, ocsUrl, rootFolder } = createNextcloudClient(options);

    this.client = client;
    this.ocsUrl = ocsUrl;
    this.rootFolder = rootFolder;
  }

  /**
   * Uploads a file to the configured Nextcloud storage.
   *
   * @param {string} fileName - The name of the file to save (e.g., 'image.png').
   * @param {Buffer} buffer - The file content as a Buffer.
   * @param {string} [folder='misc'] - The sub-folder to store the file in. Defaults to 'misc'.
   * @returns {Promise<string>} The relative path to the uploaded file (e.g. 'misc/image.png').
   * @throws {Error} If the upload fails.
   *
   * @example
   * const path = await storageService.uploadFile('avatar.png', fileBuffer, 'users/123');
   */
  async uploadFile(
    fileName: string,
    buffer: Buffer,
    folder = 'misc',
  ): Promise<string> {
    const dirPath = `/${this.rootFolder}/${folder}`;
    const filePath = `${dirPath}/${fileName}`;

    try {
      await this.ensureDirectoryExists(dirPath);
      await this.client.putFileContents(filePath, buffer);
      return `${folder}/${fileName}`;
    } catch (error) {
      this.logger.error(
        `Upload failed (${filePath}): ${error.message}`,
        error.stack,
      );
      throw new Error('Could not upload file to storage');
    }
  }

  /**
   * Generates a public share URL for a given file path.
   * Uses the Nextcloud OCS API to create a public link share.
   *
   * @param {string} relativePath - The relative path of the file (e.g. 'misc/image.png').
   * @returns {Promise<string>} The public URL to access or download the file.
   * @throws {Error} If the share creation fails or the URL cannot be retrieved.
   *
   * @example
   * const url = await storageService.getPublicUrl('misc/avatar.png');
   */
  async getPublicUrl(relativePath: string): Promise<string> {
    try {
      const fullPath = `/${this.rootFolder}/${relativePath}`;

      const response = await axios.post(
        `${this.ocsUrl}?format=${OCS_RESPONSE_FORMAT}`,
        {
          path: fullPath,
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
          },
        },
      );

      const url = response.data?.ocs?.data?.url;
      if (!url) {
        throw new Error('OCS response missing URL');
      }

      return `${url}${this.getShareSuffix(relativePath)}`;
    } catch (error) {
      this.logger.error(
        `Public URL generation failed (${relativePath}): ${error.message}`,
        error.stack,
      );
      throw new Error('Could not generate public URL');
    }
  }

  /**
   * Lists the files and directories in a specific folder.
   *
   * @param {string} [folder=''] - The folder path to list content from. Defaults to root.
   * @returns {Promise<any>} The directory contents from WebDAV.
   * @throws {Error} If listing files fails.
   *
   * @example
   * const files = await storageService.listFiles('users/123');
   */
  async listFiles(folder = '') {
    const path = `/${this.rootFolder}/${folder}`;

    try {
      return await this.client.getDirectoryContents(path, {
        deep: false,
      });
    } catch (error) {
      this.logger.error(
        `Failed to list files (${path}): ${error.message}`,
        error.stack,
      );
      throw new Error('Could not fetch files');
    }
  }

  /**
   * Retrieves the raw buffer of a file from storage.
   *
   * @param {string} relativePath - The relative path of the file (e.g. 'misc/image.png').
   * @returns {Promise<Buffer>} The file content as a Buffer.
   * @throws {Error} If the file cannot be fetched.
   *
   * @example
   * const buffer = await storageService.getFileBuffer('misc/image.png');
   */
  async getFileBuffer(relativePath: string): Promise<Buffer> {
    const fullPath = `/${this.rootFolder}/${relativePath}`;

    try {
      return (await this.client.getFileContents(fullPath, {
        format: 'binary',
      })) as Buffer;
    } catch (error) {
      const message = error?.message || 'Unknown error';
      this.logger.error(
        `Failed to fetch file (${relativePath}): ${message}`,
        error?.stack,
      );
      throw new Error('Could not fetch file from storage');
    }
  }

  /**
 * Deletes a file from Nextcloud storage.
 *
 * @param {string} relativePath - The relative path of the file (e.g. 'misc/image.png').
 * @returns {Promise<void>}
 * @throws {Error} If the file does not exist or deletion fails.
 *
 * @example
 * await storageService.deleteFile('misc/avatar.png');
 */
  async deleteFile(relativePath: string): Promise<void> {
    const fullPath = `/${this.rootFolder}/${relativePath}`;

    try {
      const exists = await this.client.exists(fullPath);

      if (!exists) {
        throw new Error(`File not found: ${relativePath}`);
      }

      await this.client.deleteFile(fullPath);
    } catch (error) {
      const message = error?.message || 'Unknown error';

      this.logger.error(
        `Failed to delete file (${relativePath}): ${message}`,
        error?.stack,
      );

      throw new Error('Could not delete file from storage');
    }
  }

  /**
 * Deletes multiple files from storage.
 *
 * @param {string[]} relativePaths
 * @returns {Promise<void>}
 */
  async deleteFiles(relativePaths: string[]): Promise<void> {
    try {
      await Promise.all(
        relativePaths.map((path) => this.deleteFile(path)),
      );
    } catch (error) {
      this.logger.error(
        `Bulk delete failed: ${error.message}`,
        error.stack,
      );
      throw new Error('Could not delete some files');
    }
  }

  private async ensureDirectoryExists(path: string) {
    const exists = await this.client.exists(path);
    if (!exists) {
      try {
        await this.client.createDirectory(path, { recursive: true });
      } catch (error) {
        if (!error?.message?.includes('409')) {
          throw error;
        }
      }
    }
  }

  private getShareSuffix(filePath: string): string {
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
}
