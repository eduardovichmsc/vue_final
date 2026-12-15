import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const LIST_SIZE = 20;
const KEEP_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class NotificationsService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  /** Notifications live for 14 days: everyone's are cleaned on start, a user's on every list request */
  async onModuleInit() {
    await this.removeExpired();
  }

  private removeExpired(userId?: number) {
    const before = new Date(Date.now() - KEEP_DAYS * DAY_MS);
    return this.prisma.notification.deleteMany({ where: { userId, createdAt: { lt: before } } });
  }

  /** Pass the transaction client to save the notification together with the change that caused it */
  async notify(userId: number, text: string, link: string, db: Prisma.TransactionClient = this.prisma) {
    await db.notification.create({ data: { userId, text, link } });
  }

  async list(userId: number) {
    await this.removeExpired(userId);
    const [items, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: LIST_SIZE,
        select: { id: true, text: true, link: true, read: true, createdAt: true },
      }),
      this.prisma.notification.count({ where: { userId, read: false } }),
    ]);
    return { items, unreadCount };
  }

  async markRead(userId: number, id: number) {
    const { count } = await this.prisma.notification.updateMany({ where: { id, userId }, data: { read: true } });
    if (count === 0) throw new NotFoundException('Notification not found');
  }

  async markAllRead(userId: number) {
    await this.prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
  }
}
