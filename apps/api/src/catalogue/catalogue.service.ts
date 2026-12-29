import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Errors } from "../common/errors";

@Injectable()
export class CatalogueService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublic() {
    const products = await this.prisma.product.findMany({
      where: { status: { in: ["active", "coming_soon", "disabled"] } },
      include: { category: true, provider: true, pricingRules: { orderBy: { version: "desc" }, take: 1 } },
      orderBy: { name: "asc" },
    });
    return products.map((p) => this.present(p, p.status === "active"));
  }

  async get(productId: string, forPurchase = false) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { category: true, provider: true, pricingRules: { orderBy: { version: "desc" }, take: 1 } },
    });
    if (!product) throw Errors.notFound("Product not found.");
    if (forPurchase && !this.isPurchasable(product)) throw Errors.productUnavailable();
    return this.present(product, this.isPurchasable(product));
  }

  async assertPurchasable(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { category: true, provider: true, pricingRules: { orderBy: { version: "desc" }, take: 1 } },
    });
    if (!product || !this.isPurchasable(product)) throw Errors.productUnavailable();
    const price = product.pricingRules[0];
    if (!price) throw Errors.productUnavailable();
    return { product, price };
  }

  isPurchasable(product: {
    status: string;
    approvalStatus: string;
    provider: { approvalStatus: string; status: string };
  }) {
    return (
      product.status === "active" &&
      product.approvalStatus === "approved" &&
      product.provider.approvalStatus === "approved" &&
      product.provider.status !== "disabled"
    );
  }

  private present(
    product: {
      id: string;
      name: string;
      description: string;
      status: string;
      policyVersion: string;
      permittedUse: string;
      eligibility: string;
      deliveryConditions: string;
      cancellationRules: string;
      refundRules: string;
      currencyCode: string;
      inputSchema: unknown;
      approvalStatus: string;
      updatedAt: Date;
      category: { slug: string; name: string };
      provider: { name: string; healthStatus: string; approvalStatus: string; status: string };
      pricingRules: { priceMinor: bigint; feeMinor: bigint; version: number }[];
    },
    purchasable: boolean,
  ) {
    const price = product.pricingRules[0];
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      status: purchasable ? "active" : product.status,
      purchasable,
      category: product.category,
      provider_health: product.provider.healthStatus,
      policy_version: product.policyVersion,
      permitted_use: product.permittedUse,
      eligibility: product.eligibility,
      delivery_conditions: product.deliveryConditions,
      cancellation_rules: product.cancellationRules,
      refund_rules: product.refundRules,
      input_schema: product.inputSchema,
      currency_code: product.currencyCode,
      price_minor: price ? Number(price.priceMinor) : null,
      fee_minor: price ? Number(price.feeMinor) : null,
      price_version: price?.version ?? null,
      updated_at: product.updatedAt.toISOString(),
    };
  }
}
