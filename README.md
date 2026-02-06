
# Nextcloud Storage Module for NestJS

Professional Nextcloud storage integration for NestJS applications. This module allows you to easily upload files, generate public share URLs, and list directory contents using WebDAV and the Nextcloud OCS API.

## Installation

Install the package via npm or yarn:

```bash
npm install nextcloud-storage
# or
yarn add nextcloud-storage
```

## Configuration

Import the `StorageModule` in your `AppModule` (or any other module) and configure it with your Nextcloud credentials.

```typescript
import { Module } from '@nestjs/common';
import { StorageModule } from 'nextcloud-storage';

@Module({
  imports: [
    StorageModule.register({
      baseUrl: 'https://cloud.your-domain.com',
      username: 'your-username', // or 'admin'
      password: 'your-app-password', // Recommended: Use an App Password, not your login password
      path: '/remote.php/dav/files/your-username',
      rootFolder: 'uploads', // Optional: All uploads will go into this folder
    }),
  ],
})
export class AppModule {}
```

### Options

| Option       | Type     | Description                                                                 |
| :----------- | :------- | :-------------------------------------------------------------------------- |
| `baseUrl`    | `string` | The full URL to your Nextcloud instance.                                    |
| `username`   | `string` | Your Nextcloud username.                                                    |
| `password`   | `string` | Your Nextcloud password or App token.                                       |
| `path`       | `string` | The WebDAV endpoint path, usually `/remote.php/dav/files/<username>`.       |
| `rootFolder` | `string` | (Optional) A subfolder to use as the root for all operations (e.g., 'app'). |

## Usage

Inject the `StorageService` into your services or controllers to start using it.

```typescript
import { Injectable } from '@nestjs/common';
import { StorageService } from 'nextcloud-storage';

@Injectable()
export class AppService {
  constructor(private readonly storageService: StorageService) {}

  async handleUpload(file: Express.Multer.File) {
    // Upload a file
    const relativePath = await this.storageService.uploadFile(
      'my-image.png',
      file.buffer,
      'user-uploads', // target sub-folder
    );
    // Returns: 'user-uploads/my-image.png'

    // Get a public share URL (view/download)
    const publicUrl = await this.storageService.getPublicUrl(relativePath);
    
    return {
      path: relativePath,
      url: publicUrl,
    };
  }

  async downloadFile(relativePath: string) {
    const buffer = await this.storageService.getFileBuffer(relativePath);
    return buffer;
  }
  
  async listFiles() {
    // List contents of the root folder (or configured rootFolder)
    const files = await this.storageService.listFiles();
    return files;
  }
}
```

## API Reference

### `uploadFile(fileName: string, buffer: Buffer, folder?: string): Promise<string>`

Uploads a file to the storage.
- **fileName**: Name of the file.
- **buffer**: File content.
- **folder**: (Optional) Subdirectory to upload to. Defaults to `'misc'`.
- **Returns**: Relative path to the uploaded file.

### `getPublicUrl(relativePath: string): Promise<string>`

Generates a public link for a file.
- **relativePath**: Path to the file (as returned by `uploadFile`).
- **Returns**: A public URL string.
    - If the file is an image/pdf, it appends `/preview`.
    - Otherwise, it appends `/download`.

### `getFileBuffer(relativePath: string): Promise<Buffer>`

Retrieves the file content as a buffer.
- **relativePath**: Path to the file.
- **Returns**: Buffer containing file data.

### `listFiles(folder?: string): Promise<FileStat[]>`

Lists files and folders in a directory.
- **folder**: (Optional) Directory to list. Defaults to root.
- **Returns**: Array of WebDAV file statistics.

## License

MIT
