import { DynamicModule } from '@nestjs/common';
import { StorageOptions } from './interfaces';
export declare class StorageModule {
    static register(options: StorageOptions): DynamicModule;
}
