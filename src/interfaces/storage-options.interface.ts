/**
 * Configuration options for the Nextcloud storage module.
 *
 * @interface StorageOptions
 */
export interface StorageOptions {
  /**
   * Base URL of the Nextcloud instance.
   *
   * @example 'https://cloud.example.com'
   */
  baseUrl: string;

  /**
   * Basic Auth Username for Nextcloud.
   *
   * @example 'admin'
   */
  username: string;

  /**
   * Basic Auth Password or App Token for Nextcloud.
   *
   * @example 'secret-password'
   */
  password: string;

  /**
   * WebDAV path suffix (usually matches remote.php/dav/files/USER).
   *
   * @example '/remote.php/dav/files/admin'
   */
  path: string;

  /**
   * Optional root folder within the Nextcloud user's storage to use as the base directory.
   * If not provided, operations will happen at the root of the user's storage.
   *
   * @example 'uploads'
   * @default undefined
   */
  rootFolder?: string;
}
