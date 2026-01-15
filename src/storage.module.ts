import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { DynamicModule } from '@nestjs/common';
import { STORAGE_OPTIONS } from './constants';
import { StorageOptions } from './interfaces';

@Module({})
export class StorageModule {
  static register(options: StorageOptions): DynamicModule {
    return {
      module: StorageModule,
      providers: [{
        provide: STORAGE_OPTIONS,
        useValue: options,
      },StorageService
    ],
      exports: [StorageService],
    };
  }
}
