import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Errors } from "../common/errors";

@Injectable()
export class SupportService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, subject: string, category: string, body: string, orderId?: string) {
    if (orderId) {
      const order = await this.prisma.order.findFirst({ where: { id: orderId, userId } });
      if (!order) throw Errors.notFound("Order not found.");
    }
    return this.prisma.supportTicket.create({
      data: {
        userId,
        orderId,
        category,
        subject,
        messages: { create: { authorType: "customer", authorId: userId, body, internal: false } },
      },
    });
  }

  async listMine(userId: string) {
    return this.prisma.supportTicket.findMany({
      where: { userId },
      include: { messages: { where: { internal: false }, orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async adminList() {
    return this.prisma.supportTicket.findMany({
      include: { user: true, order: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
}
