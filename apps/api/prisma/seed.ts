import { PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";
import {
  CURRENCY_CODE,
  LEDGER_ACCOUNTS,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  ROLES,
} from "@verifyme/shared";

const prisma = new PrismaClient();

async function main() {
  for (const code of Object.values(PERMISSIONS)) {
    await prisma.permission.upsert({
      where: { permissionCode: code },
      update: {},
      create: { permissionCode: code },
    });
  }

  for (const [roleName, perms] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    });
    for (const code of perms) {
      const permission = await prisma.permission.findUniqueOrThrow({ where: { permissionCode: code } });
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const platformAccounts = [
    { code: LEDGER_ACCOUNTS.PAYMENT_CLEARING, type: "asset" as const },
    { code: LEDGER_ACCOUNTS.SERVICE_REVENUE, type: "revenue" as const },
    { code: LEDGER_ACCOUNTS.PLATFORM_ADJUSTMENT, type: "expense" as const },
  ];
  for (const account of platformAccounts) {
    await prisma.ledgerAccount.upsert({
      where: { uniqueKey: `${account.code}::${CURRENCY_CODE}` },
      update: {},
      create: {
        uniqueKey: `${account.code}::${CURRENCY_CODE}`,
        accountCode: account.code,
        accountType: account.type,
        currencyCode: CURRENCY_CODE,
      },
    });
  }

  const firstParty = await prisma.provider.upsert({
    where: { id: "00000000-0000-4000-8000-000000000001" },
    update: { status: "healthy", approvalStatus: "approved", healthStatus: "healthy" },
    create: {
      id: "00000000-0000-4000-8000-000000000001",
      name: "VerifyMe first-party sandbox",
      adapterKey: "first_party_sandbox",
      status: "healthy",
      approvalStatus: "approved",
      healthStatus: "healthy",
    },
  });

  const gated = await prisma.provider.upsert({
    where: { id: "00000000-0000-4000-8000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-4000-8000-000000000002",
      name: "External messaging (provider-gated)",
      adapterKey: "gated_messaging",
      status: "disabled",
      approvalStatus: "pending",
      healthStatus: "disabled",
    },
  });

  const sandboxCat = await prisma.category.upsert({
    where: { slug: "sandbox" },
    update: {},
    create: { slug: "sandbox", name: "Sandbox" },
  });
  const numbersCat = await prisma.category.upsert({
    where: { slug: "numbers" },
    update: {},
    create: { slug: "numbers", name: "Numbers & SMS" },
  });
  const emailCat = await prisma.category.upsert({
    where: { slug: "email" },
    update: {},
    create: { slug: "email", name: "Email" },
  });
  const promoCat = await prisma.category.upsert({
    where: { slug: "promotions" },
    update: {},
    create: { slug: "promotions", name: "Promotions" },
  });

  const sandboxProduct = await prisma.product.upsert({
    where: { id: "00000000-0000-4000-8000-000000000101" },
    update: { status: "active", approvalStatus: "approved" },
    create: {
      id: "00000000-0000-4000-8000-000000000101",
      categoryId: sandboxCat.id,
      providerId: firstParty.id,
      name: "Sandbox verification ping",
      description:
        "A first-party test product that completes immediately. Use it to prove wallet reservation, fulfilment and receipts without a live supplier.",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["purpose"],
        properties: {
          purpose: { type: "string", enum: ["sandbox_self_test"] },
          notes: { type: "string" },
        },
      },
      status: "active",
      policyVersion: "2026-12-01",
      permittedUse: "Controlled QA and first-party sandbox testing only.",
      eligibility: "Verified customer accounts in good standing.",
      deliveryConditions: "Completes asynchronously within seconds in the sandbox adapter.",
      cancellationRules: "Cancellable only while queued, before provider submission.",
      refundRules: "Failed or cancelled-before-submit orders release the reservation in full.",
      approvalStatus: "approved",
      approvalReviewedAt: new Date(),
    },
  });

  await prisma.pricingRule.upsert({
    where: { productId_version: { productId: sandboxProduct.id, version: 1 } },
    update: {},
    create: {
      productId: sandboxProduct.id,
      costMinor: 0,
      priceMinor: 150000,
      feeMinor: 0,
      effectiveFrom: new Date("2026-01-01"),
      version: 1,
    },
  });

  const gatedProducts = [
    {
      id: "00000000-0000-4000-8000-000000000102",
      categoryId: numbersCat.id,
      name: "Authorised business SMS (coming soon)",
      description:
        "Disabled until provider rights, permitted use and legal review are complete. Not for bypassing third-party OTP or anti-abuse controls.",
    },
    {
      id: "00000000-0000-4000-8000-000000000103",
      categoryId: emailCat.id,
      name: "Managed VerifyMe inbox (coming soon)",
      description: "Only inboxes/domains VerifyMe controls or is authorised to operate will be enabled.",
    },
    {
      id: "00000000-0000-4000-8000-000000000104",
      categoryId: promoCat.id,
      name: "Consent-based campaigns (coming soon)",
      description: "Fake engagement is out of scope. This category stays disabled until an approved campaign provider exists.",
    },
  ];
  for (const item of gatedProducts) {
    await prisma.product.upsert({
      where: { id: item.id },
      update: { status: "coming_soon", approvalStatus: "pending" },
      create: {
        id: item.id,
        categoryId: item.categoryId,
        providerId: gated.id,
        name: item.name,
        description: item.description,
        inputSchema: { type: "object", additionalProperties: false, properties: {} },
        status: "coming_soon",
        policyVersion: "2026-12-01",
        permittedUse: "Not authorised for sale.",
        eligibility: "Unavailable until approval.",
        deliveryConditions: "Not active.",
        cancellationRules: "Not saleable.",
        refundRules: "Not saleable.",
        approvalStatus: "pending",
      },
    });
  }

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@verifyme.local").toLowerCase();
  const customerEmail = (process.env.SEED_CUSTOMER_EMAIL || "customer@verifyme.local").toLowerCase();
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: ROLES.ADMIN } });
  const customerRole = await prisma.role.findUniqueOrThrow({ where: { name: ROLES.CUSTOMER } });

  const admin = await prisma.user.upsert({
    where: { emailNormalized: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      emailNormalized: adminEmail,
      name: "VerifyMe Admin",
      passwordHash: await argon2.hash(process.env.SEED_ADMIN_PASSWORD || "ChangeMeAdmin!23", {
        type: argon2.argon2id,
      }),
      status: "active",
      emailVerifiedAt: new Date(),
      totpSecretEnc: process.env.SEED_ADMIN_TOTP_SECRET || "JBSWY3DPEHPK3PXP",
      totpEnabledAt: new Date(),
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
    update: {},
    create: { userId: admin.id, roleId: adminRole.id },
  });

  const customer = await prisma.user.upsert({
    where: { emailNormalized: customerEmail },
    update: {},
    create: {
      email: customerEmail,
      emailNormalized: customerEmail,
      name: "Demo Customer",
      passwordHash: await argon2.hash(process.env.SEED_CUSTOMER_PASSWORD || "ChangeMeCustomer!23", {
        type: argon2.argon2id,
      }),
      status: "active",
      emailVerifiedAt: new Date(),
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: customer.id, roleId: customerRole.id } },
    update: {},
    create: { userId: customer.id, roleId: customerRole.id },
  });

  for (const user of [admin, customer]) {
    await prisma.wallet.upsert({
      where: { userId_currencyCode: { userId: user.id, currencyCode: CURRENCY_CODE } },
      update: {},
      create: { userId: user.id, currencyCode: CURRENCY_CODE },
    });
    await prisma.ledgerAccount.upsert({
      where: { uniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${user.id}:${CURRENCY_CODE}` },
      update: {},
      create: {
        uniqueKey: `${LEDGER_ACCOUNTS.WALLET_LIABILITY}:${user.id}:${CURRENCY_CODE}`,
        accountCode: LEDGER_ACCOUNTS.WALLET_LIABILITY,
        accountType: "liability",
        ownerUserId: user.id,
        currencyCode: CURRENCY_CODE,
      },
    });
  }

  await prisma.platformSetting.upsert({
    where: { key: "topup_limits" },
    update: {},
    create: { key: "topup_limits", value: { min_minor: 10000, max_minor: 500000000, currency: "NGN" } },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
