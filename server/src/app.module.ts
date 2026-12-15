import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { ApplicationsModule } from './applications/applications.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CompaniesModule } from './companies/companies.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { InternshipsModule } from './internships/internships.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { OptionsModule } from './options/options.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { StatsModule } from './stats/stats.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    InternshipsModule,
    ApplicationsModule,
    FavoritesModule,
    CompaniesModule,
    StatsModule,
    AdminModule,
    NotificationsModule,
    OptionsModule,
  ],
})
export class AppModule {}
