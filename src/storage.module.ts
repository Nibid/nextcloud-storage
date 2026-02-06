import { Module, Global } from '@nestjs/common';
import { StorageService } from './storage.service';
import { DynamicModule } from '@nestjs/common';
import { STORAGE_OPTIONS } from './constants';
import { StorageOptions } from './interfaces';


@Global()
@Module({})
export class StorageModule {
  static register(options: StorageOptions): DynamicModule {
    return {
      module: StorageModule,
      providers: [
        {
          provide: STORAGE_OPTIONS,
          useValue: {
            rootFolder: 'uploads',
            ...options,
          },
        },
        StorageService,
      ],
      exports: [StorageService],
    };
  }
}