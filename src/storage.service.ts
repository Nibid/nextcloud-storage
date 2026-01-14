import {Inject, Injectable } from '@nestjs/common';
import {createClient, WebDAVClient} from 'webdav';
import { STORAGE_OPTIONS } from './constants';
import type { StorageOptions } from './interfaces';

@Injectable()
export class StorageService {
    private readonly client: WebDAVClient;

    constructor(
      @Inject(STORAGE_OPTIONS)
      private readonly options: StorageOptions)
      {
      this.client = createClient(this.options.url, {
      username: this.options.username,
      password: this.options.password,
    });  
    }
}
