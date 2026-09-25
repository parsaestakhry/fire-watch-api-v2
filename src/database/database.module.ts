import { Module, Global, Inject, OnModuleDestroy } from '@nestjs/common';
import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg'; // Change this to your DB driver
import { ConfigService } from '@nestjs/config';
import { DB } from './database.types.js';

// Create an injection token
export const KYSELY_CONNECTION = 'KYSELY_CONNECTION';

@Global() // Makes the module available globally so you don't have to import it everywhere
@Module({})
export class DatabaseModule implements OnModuleDestroy {
  constructor(@Inject(KYSELY_CONNECTION) private readonly db: Kysely<DB>) {}

  // Gracefully close the connection pool when the app shuts down
  async onModuleDestroy() {
    await this.db.destroy();
  }

  static forRoot() {
    return {
      module: DatabaseModule,
      providers: [
        {
          provide: KYSELY_CONNECTION,
          useFactory: (configService: ConfigService) => {
            // Initialize Kysely with your introspected Database interface
            return new Kysely<DB>({
              dialect: new PostgresDialect({
                pool: new Pool({
                  connectionString: configService.get('DATABASE_URL'),
                }),
              }),
            });
          },
          inject: [ConfigService],
        },
      ],
      exports: [KYSELY_CONNECTION],
    };
  }
}
