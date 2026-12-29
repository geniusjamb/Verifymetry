# VerifyMe

## Technical Product Requirements Document (Technical PRD)

**Version:** 1.0  
**Prepared:** 11 December 2026  
**Status:** Draft for architecture and engineering review  
**Companion document:** VerifyMe Product Requirements Document (PRD/PDR), Version 1.0  
**Initial market assumption:** Nigeria; NGN wallet and display currency  
**Product type:** Responsive web marketplace with customer portal, admin console and developer API

> **Document purpose**  
> This document translates the VerifyMe product requirements into an implementable technical specification. It describes the proposed system architecture, components, data entities, API behaviour, financial controls, integrations, security requirements, deployment model and engineering acceptance criteria. It is a proposed design, not a description of an existing production system.

> **Scope and acceptable-use boundary**  
> VerifyMe must only provide services that it owns, operates or is contractually authorised to resell. Messaging and number capabilities are intended for legitimate business communications, first-party verification and controlled testing—not to bypass another platform's OTP, identity, anti-abuse or account-security controls. Email capabilities are limited to inboxes/domains that VerifyMe controls or is authorised to operate. Promotion capabilities must use legitimate, consent-based campaign services and approved platform integrations; fake followers, likes, views, reviews or deceptive engagement are out of scope. A product must remain disabled until provider rights, legal review and destination-platform requirements are documented and approved.

---

## 1. Document control

| Field | Detail |
|---|---|
| Product | VerifyMe |
| Document | Technical Product Requirements Document |
| Version | 1.0 |
| Date | 11 December 2026 |
| Status | Draft for architecture and engineering review |
| Owner | VerifyMe Product Owner (to be assigned) |
| Audience | Technical lead, frontend/backend engineers, QA, DevOps, security, operations, finance and product owner |
| Source baseline | VerifyMe Product Requirements Document (PRD/PDR) Version 1.0 |
| Database platform | MySQL 8 (InnoDB; 8.4 LTS recommended), or a managed MySQL-compatible service with full foreign-key support. See §21. |
| Change control | Changes to wallet logic, payment handling, data access, provider behaviour, order state or security controls require technical review and approval. |

### 1.1 Normative language

- **MUST**: release-critical; implementation is not acceptable without it.
- **SHOULD**: required unless an approved reason is documented.
- **MAY**: optional or suitable for a later release.
- **TBD**: requires a decision before the affected feature can be released.
- **Provider-gated**: must remain disabled until provider authorisation, use-case approval and legal review are complete.

### 1.2 Relationship to the product PRD

The product PRD defines user value, feature scope and business acceptance. This Technical PRD defines the proposed implementation and technical acceptance. Where a product feature is provider-gated, the technical team must build the control plane and disabled state first; it must not activate the live service on the assumption that the UI is complete.

## 2. Technical goals and design principles

### 2.1 Technical goals

1. Deliver a secure, responsive customer web application and a separate role-protected administration workspace.
2. Use one central backend as the source of truth for customers, catalogue, pricing, wallet, orders, refunds and API access.
3. Keep all financial movement ledger-based, idempotent, auditable and safe under concurrent requests.
4. Isolate third-party integrations behind provider adapters so a supplier can be replaced without rewriting customer workflows.
5. Process slow or unreliable work asynchronously through a durable queue and worker model.
6. Expose a versioned developer API that applies exactly the same permissions, pricing, wallet and acceptable-use rules as the website.
7. Provide monitoring, reconciliation, backup and recovery capabilities before public launch.
8. Make product/provider activation configurable and reversible without a code deployment.

### 2.2 Design principles

| Principle | Technical implication |
|---|---|
| One source of truth | Web, admin, workers and public API call the same domain services and database rules. |
| Modular monolith first | Deploy one backend application with clear modules; split services only when load or team boundaries justify it. |
| Ledger over mutable balance | Financial records are append-only; cached balances are derived and reconciled. |
| Secure by default | Least privilege, MFA for staff, server-side validation, encrypted secrets and safe defaults. |
| Asynchronous integration | Provider calls, webhook handling, polling, expiry and notifications run through workers. |
| Idempotent operations | Retried requests/events must not duplicate charges, credits, refunds or provider orders. |
| Fail closed | Unknown provider, payment or risk state must not silently become a successful purchase. |
| Data minimisation | Store only fields required for the service, support, accounting and legal obligations. |
| Observable operations | Every critical order/payment transition has a traceable event and operational metric. |

## 3. System context and architecture

### 3.1 Logical system context

| Actor / system | Responsibility | Trust boundary |
|---|---|---|
| Customer browser | Uses the public site and customer portal. | Untrusted client; all values must be validated by the backend. |
| Admin browser | Staff use operational tools. | Untrusted client; requires MFA, RBAC and audit logging. |
| Frontend application | Renders pages and calls backend APIs. | Must not contain provider secrets or make final financial decisions. |
| Backend API | Authentication checks, domain rules, catalogue, wallet, orders and admin operations. | Trusted application layer; validates all inputs and permissions. |
| MySQL 8 (InnoDB) database | Persistent transactional records. | Private network; least-privilege credentials; encrypted backups. |
| Queue and workers | Asynchronous provider calls, webhook processing, polling, expiry and notifications. | Separate worker credentials and bounded retry policies. |
| Payment processor | Receives payments and reports payment status. | External; webhook signature and server-side verification required. |
| Approved service provider | Supplies an authorised product or fulfilment capability. | External; contract, use-case and payload validation required. |
| Email/notification provider | Sends transactional messages. | External; only minimum necessary data is sent. |
| Monitoring platform | Collects logs, metrics, traces and alerts. | Sensitive fields must be redacted. |

### 3.2 Recommended reference architecture

Use a **modular monolith** for the first production release. It is easier to build, test and operate than a set of microservices while preserving clear module boundaries. Run the web frontend, API and background workers as separate deployable processes where practical, but keep domain logic in one versioned codebase.

```text
Customer browser                 Admin browser                 Developer client
       |                               |                               |
       +-------------------------------+-------------------------------+
                                       |
                             CDN / WAF / TLS termination
                                       |
                         Web frontend (Next.js / TypeScript)
                                       |
                           Backend API (NestJS / REST)
                                       |
       +-------------------------------+-------------------------------+
       |               |               |               |               |
   Identity        Catalogue        Wallet          Orders          Admin/RBAC
       |               |               |               |               |
       +---------------+---------------+---------------+---------------+
                                       |
                            MySQL 8 (InnoDB) database
                                       |
                              Transactional outbox
                                       |
                                Queue (Redis)
                                       |
                    Background workers / provider adapters
                       |              |              |
                   Payments     Approved services  Notifications
                       |              |              |
                 Payment PSP    External provider  Email/SMS gateway

             Observability: logs + metrics + traces + alerting
```

### 3.3 Recommended technology stack

The stack below is a practical TypeScript-based baseline. It is a recommendation for the first implementation, not a vendor commitment. Confirm final selections after a short technical spike and provider SDK review.

| Layer | Recommended baseline | Technical notes |
|---|---|---|
| Web frontend | Next.js App Router, React, TypeScript | Responsive public site, customer portal and admin UI. Separate admin route group and permission checks. |
| UI styling | Tailwind CSS and a maintained component library | Shared design tokens, accessible components and responsive layouts. |
| Backend API | NestJS with TypeScript | Modular REST API, DTO validation, guards, OpenAPI/Swagger generation. |
| API schema | REST/JSON, OpenAPI 3.x | Version under `/v1`; consistent error format and request IDs. |
| Database | MySQL 8 (InnoDB; 8.4 LTS recommended) | ACID transactions, `SELECT … FOR UPDATE` row locks, `CHECK` and foreign-key constraints, `DATETIME(6)` UTC timestamps, `BIGINT` integer minor units and `JSON` columns for provider-specific metadata (indexed via generated columns where justified). |
| ORM / migrations | Prisma or TypeORM | Pick one; migrations are reviewed and run through deployment pipeline. Prisma uses `provider = "mysql"`; raw SQL may be used for `SELECT … FOR UPDATE` locking, `CHECK` constraints and ledger operations. |
| Queue | Redis with BullMQ | Durable jobs, bounded retries, dead-letter handling and scheduled tasks. Queue is not the financial system of record. |
| Authentication | Managed OIDC/auth provider or securely implemented identity module | Email verification, password recovery, MFA for staff, secure sessions and Google sign-in if enabled. |
| Payments | Paystack or Flutterwave adapter (final provider TBD) | Choose after merchant onboarding, settlement, webhook and chargeback review. Do not hard-code one provider into wallet logic. |
| Email notifications | Transactional email service | Verified sending domain, templates, suppression and delivery status. |
| File/object storage | S3-compatible private storage | Store receipts/exports only where needed; signed short-lived download URLs. |
| Hosting | Managed Node runtime + managed MySQL-compatible database (e.g. AWS RDS/Aurora MySQL or Azure Database for MySQL) + managed Redis | Choose region, binary-log point-in-time recovery (PITR) backups, private networking, secrets manager and scaling options; use a MySQL service that preserves full foreign-key and `CHECK` constraint support. |
| CI/CD | GitHub Actions or equivalent | Lint, typecheck, tests, dependency scanning, build and controlled deployment. |
| Observability | OpenTelemetry-compatible tooling, error tracking and metrics dashboards | Redact PII, payment data, message bodies, access tokens and API secrets. |

### 3.4 Deployment topology

- **Development:** local MySQL 8 (InnoDB) and Redis-compatible services (installed natively on the developer machine or via Docker Compose where available) and synthetic data; no production credentials or live provider transactions.
- **Staging:** production-like infrastructure, sandbox payment/provider credentials and seeded test accounts.
- **Production:** isolated database, queue, object storage, secrets, monitoring and staff access.
- The application MUST use environment-specific configuration. Secrets MUST be stored in a managed secret store or protected deployment secrets, never committed to source control.
- Production database access MUST be limited to application/worker roles and named operators with audited, time-limited access.

## 4. Application modules and service boundaries

| Module | Responsibilities | Owns / controls |
|---|---|---|
| Identity & Access | Registration, verification, login sessions, password reset, MFA hooks, RBAC, API-key auth. | User identity, sessions, roles, permission checks. |
| Customer Profile | Profile fields, preferences, account status and consent records. | Customer profile and consent history. |
| Catalogue | Categories, products, service definitions, input schemas, eligibility and active state. | Product metadata and policy gate. |
| Pricing | Price calculation, fees, supplier costs, margin rules and price snapshots. | Versioned pricing configuration. |
| Wallet & Ledger | Wallet accounts, reservations, journal transactions, reconciliation and receipts. | Financial source of truth. |
| Payments | Payment intents, provider references, webhook verification and reconciliation. | External payment lifecycle. |
| Orders | Order creation, state machine, fulfilment details, cancellation and event timeline. | Central customer order record. |
| Provider Integrations | Provider adapters, credentials references, health, mapping, submit/status/cancel. | Provider connectivity and provider event normalisation. |
| Refunds | Eligibility rules, partial calculation, approvals and ledger posting. | Refund decision and refund record. |
| Notifications | Email/SMS/in-app notification templates and delivery status. | Notification jobs and preferences. |
| Support | Tickets, assignment, replies, internal notes and escalation. | Support case history. |
| Developer API | API key lifecycle, scopes, rate limits, API request audit and documentation. | External developer access. |
| Administration | Staff tools, configuration, reports and audit views. | Operational control plane. |
| Audit & Reporting | Append-only audit events, operational metrics and exports. | Compliance and operational traceability. |

### 4.1 Module dependency rules

- The frontend MUST NOT call providers or payment gateways directly for privileged operations.
- The Wallet module MUST NOT depend on frontend state or provider-specific response formats.
- Provider adapters MUST return a normalised result to the Orders module.
- Payment webhooks MUST enter through a verified integration endpoint and be processed idempotently.
- Admin actions MUST use the same domain services as user actions, with additional permission checks and audit events.
- Notifications MUST be triggered from committed business events, not from uncommitted UI assumptions.

## 5. Technical functional requirements

Priority definitions: **P0** is required for initial production launch; **P1** is required for a stable first release; **P2** is a later enhancement. “Provider-gated” means disabled until approval conditions are satisfied.

### 5.1 Frontend and session requirements

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| FE-001 | P0 | Frontend MUST be responsive and support current major desktop/mobile browsers. | Core flows are usable at 360px, 768px and desktop breakpoints without horizontal overflow. |
| FE-002 | P0 | Frontend MUST obtain all customer-specific data from authenticated backend endpoints. | No customer balance, order or permission is trusted from local storage or client-calculated values. |
| FE-003 | P0 | Private routes MUST enforce server-side authentication and permission checks. | Direct URL access while logged out or unauthorised returns login/403. |
| FE-004 | P1 | Forms MUST show field-level validation and accessible error states. | Keyboard and screen-reader users can identify and correct invalid fields. |
| FE-005 | P1 | UI MUST present loading, empty, error, pending and success states distinctly. | Network or provider uncertainty is never displayed as a completed purchase. |
| FE-006 | P1 | Admin UI MUST be a protected route group. | Admin content cannot be fetched by a customer role. |

### 5.2 Identity and access requirements

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| IAM-001 | P0 | Users MUST have a unique verified email identity. | Duplicate verified email cannot create a second active account. |
| IAM-002 | P0 | Authentication MUST use secure server-managed sessions or signed tokens with rotation/revocation support. | Logout and security reset invalidate relevant sessions. |
| IAM-003 | P0 | Staff/admin accounts MUST use MFA. | Staff cannot access production admin routes without MFA completion. |
| IAM-004 | P0 | Backend MUST enforce RBAC on every protected operation. | Automated tests prove role restrictions for customer, support, finance, operations and admin. |
| IAM-005 | P0 | API keys MUST be stored as hashes; raw secret is displayed only once. | Database/log review finds no plaintext API key. |
| IAM-006 | P1 | Login, reset and registration endpoints MUST be rate-limited and abuse-monitored. | Repeated attempts are throttled and create security events. |
| IAM-007 | P1 | Sensitive account changes SHOULD require re-authentication. | Email, password and MFA changes follow a documented verification flow. |

### 5.3 Catalogue and provider controls

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| CAT-001 | P0 | Catalogue records MUST include category, product name, description, input schema, status, currency and policy version. | Invalid/incomplete products cannot be activated. |
| CAT-002 | P0 | Every product MUST reference an approved provider or a first-party fulfilment process. | Product activation is blocked without approval state and provider mapping. |
| CAT-003 | P0 | Operations MUST be able to disable a product/provider immediately. | New order attempts fail safely after disable; existing orders remain traceable. |
| CAT-004 | P0 | Product pages MUST disclose eligibility, price basis, delivery conditions and cancellation/refund rules. | User must accept material terms before order confirmation. |
| CAT-005 | P1 | Catalogue availability MUST include last-updated time or a clear availability state. | Stale inventory cannot be represented as guaranteed live availability. |
| CAT-006 | P1 | Price changes MUST be versioned and orders MUST retain a price snapshot. | Historical orders display the confirmed price, not the current catalogue price. |
| CAT-007 | Provider-gated | Number/SMS products may only support authorised communication, first-party verification or controlled QA/test use. | No product path is designed to bypass third-party OTP or anti-abuse checks. |
| CAT-008 | Provider-gated | Email products may only use domains/inboxes controlled by VerifyMe or authorised by written provider agreement. | No unauthorised resale or access to third-party mailbox brands. |
| CAT-009 | Provider-gated | Promotion products must be consent-based and compliant with destination-platform policies. | No fake engagement, deceptive metrics, fake reviews or credential collection. |

### 5.4 Wallet and financial requirements

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|
| FIN-001 | P0 | Wallet MUST use NGN integer minor units (kobo) for all calculations. | No floating-point currency arithmetic in financial code. |
| FIN-002 | P0 | All money movement MUST create immutable, balanced ledger entries. | Every posted journal transaction has equal total debits and credits. |
| FIN-003 | P0 | Wallet balance MUST be derived from ledger activity and active reservations; cached balance is only an optimisation. | Reconciliation job detects and reports cache/ledger mismatch. |
| FIN-004 | P0 | Top-ups MUST be credited only after server-side payment verification or controlled bank reconciliation. | Browser redirect alone cannot create a wallet credit. |
| FIN-005 | P0 | Payment and wallet posting MUST be idempotent. | Replayed payment event cannot create a duplicate credit. |
| FIN-006 | P0 | Order funds MUST be reserved atomically before external fulfilment submission. | Concurrent purchases cannot overspend available balance. |
| FIN-007 | P0 | Failed/expired eligible orders MUST release reservation or post a refund through the ledger. | Balance restoration is traceable and never implemented as a direct overwrite. |
| FIN-008 | P0 | Manual adjustments MUST require reason, actor and reference; high-value adjustments require second approval. | Adjustment is visible in audit log and ledger. |
| FIN-009 | P1 | Daily reconciliation MUST compare provider payments, ledger postings, refunds and settlement records. | Exceptions are shown in an operations report with an owner/status. |
| FIN-010 | P1 | Fees, minimum/maximum top-up and refund thresholds MUST be configurable. | Configuration changes are permission-controlled and audited. |

### 5.5 Order and fulfilment requirements

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| ORD-001 | P0 | Web and API purchases MUST create the same central order structure. | Same fields, state machine and audit history for both channels. |
| ORD-002 | P0 | Order creation MUST persist order, wallet reservation and outbox job in one database transaction. | Failure at any step rolls back all three records. |
| ORD-003 | P0 | Provider submission MUST occur asynchronously outside the database transaction. | Slow provider response does not hold a DB transaction open. |
| ORD-004 | P0 | Order state transitions MUST be validated against a defined state machine. | Invalid transition is rejected and logged. |
| ORD-005 | P0 | Provider callbacks/poll results MUST be normalised and deduplicated. | Repeated event does not re-run fulfilment or refund logic. |
| ORD-006 | P0 | Unknown provider result MUST enter a reconciliation/manual-review path, not trigger blind duplicate submission. | Retry logic first checks provider reference/idempotency key. |
| ORD-007 | P1 | Customers MUST see order timeline and clear status descriptions. | Every current status has a customer-safe message and timestamp. |
| ORD-008 | P1 | Cancellation MUST be permitted only for eligible states/products. | Backend rejects cancellation outside configured rules. |

### 5.6 Refund requirements

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| REF-001 | P0 | Refund eligibility MUST be evaluated by a central policy service. | Same policy is applied from web, admin and API. |
| REF-002 | P0 | Refund MUST reference original order and ledger transaction. | Full trace from order to refund posting. |
| REF-003 | P0 | Refund posting MUST be idempotent. | Duplicate event cannot refund twice. |
| REF-004 | P1 | Partial refunds MUST use a versioned, measurable calculation rule. | Calculation basis and delivered/refundable quantity are stored. |
| REF-005 | P1 | Manual refund decisions MUST record reason, operator and approver. | No silent manual adjustment. |

### 5.7 Developer API requirements

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| API-001 | P0 | API MUST use HTTPS and versioned routes under `/v1`. | Non-TLS requests are redirected or rejected at the edge. |
| API-002 | P0 | API MUST authenticate scoped API keys or approved OAuth clients. | Invalid/revoked key returns 401; insufficient scope returns 403. |
| API-003 | P0 | API MUST enforce account status, product eligibility, wallet checks and order rules. | API cannot bypass any web restriction. |
| API-004 | P0 | Order-creating endpoints MUST support an idempotency key. | Repeating the same key and payload returns the original result. |
| API-005 | P1 | OpenAPI documentation MUST define schema, examples, errors and rate limits. | Generated specification passes schema validation. |
| API-006 | P1 | API usage MUST be monitored per key/customer. | Rate-limit events and abnormal usage are visible to operations. |

### 5.8 Admin and audit requirements

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| ADM-001 | P0 | Admin routes MUST enforce role and permission checks on the backend. | Hiding a UI button is not the only access control. |
| ADM-002 | P0 | Product/provider activation, pricing changes and account restrictions MUST be audited. | Actor, action, target, reason and timestamp are stored. |
| ADM-003 | P0 | Finance staff MUST have read access to ledger and reconciliation views. | Finance cannot rewrite posted ledger records. |
| ADM-004 | P0 | Support staff MUST not edit wallet balances directly. | All monetary changes use approved ledger workflows. |
| ADM-005 | P1 | High-risk actions SHOULD use dual approval. | One person cannot both request and approve a configured high-risk adjustment. |
| ADM-006 | P1 | Admin reports MUST show source period, currency and timezone. | Totals can be reproduced from underlying records. |

## 6. Data model and database requirements

### 6.1 Database conventions

- Primary keys: UUIDv4 generated by the application and stored as `CHAR(36)`; use one convention consistently.
- Timestamps: store UTC in `DATETIME(6)` (MySQL has no timezone-aware timestamp type); the application MUST interpret all stored timestamps as UTC and convert to Africa/Lagos for display where appropriate.
- Currency: store amounts as `BIGINT` integer minor units; include `currency_code` (initially `NGN`).
- Status and category values: MySQL `ENUM` columns or reference tables with migrations.
- Exact-match identifiers: `email_normalized`, public references, provider event IDs and idempotency keys MUST use a binary-like collation such as `utf8mb4_0900_bin` so uniqueness is exact and accent/case-insensitive collations cannot conflate distinct values.
- Soft deletion: only for records where legally/operationally appropriate; financial ledger and audit records are not hard-deleted by normal application flows.
- Sensitive payloads: store encrypted payload references where retention is approved; avoid copying entire provider payloads into general logs.
- Every table MUST include appropriate creation/update timestamps; mutable entities should include an optimistic concurrency/version field where useful.
- Concurrent reservation serialisation: InnoDB `SELECT … FOR UPDATE` on the wallet row with bounded deadlock/lock-wait timeout retry (§7.2, §11.2).

### 6.2 Core entities

**Identity and wallet entities**

| Entity | Important fields | Notes / constraints |
|---|---|---|
| `users` | `id`, `email_normalized`, `name`, `status`, `email_verified_at`, `created_at` | Unique index on normalized email; status controls order permissions. |
| `user_sessions` | `id`, `user_id`, `session_hash`, `expires_at`, `revoked_at` | Store hashed session identifiers where applicable; revoke on security events. |
| `roles` / `permissions` | `id`, `name`, `permission_code` | RBAC mapping; do not rely on client-side role labels. |
| `wallets` | `id`, `user_id`, `currency_code`, `status`, `balance_cache_minor`, `version` | Unique wallet per user/currency for initial scope; cache is not the ledger source of truth. |
| `ledger_accounts` | `id`, `account_code`, `account_type`, `owner_user_id`, `currency_code` | Includes customer wallet liability and platform clearing/revenue/settlement accounts. |
| `ledger_transactions` | `id`, `reference`, `type`, `status`, `idempotency_key`, `related_order_id`, `created_at` | Unique reference and idempotency key within defined scope. Posted transactions are immutable. |
| `ledger_entries` | `id`, `transaction_id`, `account_id`, `side`, `amount_minor`, `created_at` | Amount > 0; debit/credit totals must balance for each transaction. |
| `wallet_reservations` | `id`, `wallet_id`, `order_id`, `amount_minor`, `status`, `expires_at` | Unique active reservation per order; released or captured once. |
| `payment_intents` | `id`, `user_id`, `provider`, `provider_reference`, `amount_minor`, `currency_code`, `status`, `idempotency_key` | Unique provider reference; never trust browser-provided status. |
| `payment_events` | `id`, `provider`, `provider_event_id`, `signature_valid`, `payload_ref`, `processed_at` | Unique provider/event ID; raw payload encrypted or minimised. |

**Catalogue, order and operations entities**

| Entity | Important fields | Notes / constraints |
|---|---|---|
| `products` | `id`, `category_id`, `provider_id`, `name`, `description`, `input_schema`, `status`, `policy_version` | Product activation requires provider/legal approval metadata. |
| `pricing_rules` | `id`, `product_id`, `cost_minor`, `price_minor`, `fee_minor`, `effective_from`, `effective_to`, `version` | No overwriting historical order pricing. |
| `providers` | `id`, `name`, `status`, `approval_status`, `credentials_secret_ref`, `health_status` | Secret value stays in secret manager; DB stores reference only. |
| `orders` | `id`, `public_reference`, `user_id`, `product_id`, `provider_id`, `status`, `price_snapshot`, `input_payload_ref`, `idempotency_key` | Unique public reference; owner-scoped reads. |
| `order_events` | `id`, `order_id`, `from_status`, `to_status`, `source`, `reason_code`, `created_at` | Append-only timeline. |
| `provider_events` | `id`, `provider_id`, `external_event_id`, `order_id`, `event_type`, `payload_ref`, `processed_at` | Unique external event ID per provider. |
| `refunds` | `id`, `order_id`, `amount_minor`, `currency_code`, `reason_code`, `status`, `approved_by` | Links to original order and refund ledger transaction. |
| `api_keys` | `id`, `user_id`, `prefix`, `secret_hash`, `scopes`, `last_used_at`, `revoked_at` | Raw key shown once; prefix may be displayed later. |
| `idempotency_records` | `id`, `scope`, `key`, `request_hash`, `response_ref`, `status`, `expires_at` | Same key with different payload returns conflict. |
| `outbox_events` | `id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload`, `published_at` | Written in same transaction as business change; worker publishes safely. |
| `support_tickets` | `id`, `user_id`, `order_id`, `category`, `status`, `assigned_to` | Customer-visible messages separated from internal notes. |
| `audit_logs` | `id`, `actor_type`, `actor_id`, `action`, `target_type`, `target_id`, `reason`, `metadata` | Append-only for application users; metadata redacted. |

JSON-bearing columns (`products.input_schema`, `orders.price_snapshot`, `orders.input_payload`, `refunds.calculation_basis`, `idempotency_records.response_ref`, `api_keys.scopes`, `outbox_events.payload`, `audit_logs.metadata`, `platform_settings.value`) use the MySQL `JSON` type. MySQL `JSON` has no general-purpose GIN index; validate schemas in the application and expose generated columns with indexes for any field that must be queried at scale.

### 6.3 Required indexes and constraints

1. Unique: `users(email_normalized)` using `utf8mb4_0900_bin` for exact matching.
2. Unique: `orders(public_reference)` and scoped `orders(user_id, idempotency_key)` (`idempotency_key` is non-null; MySQL permits multiple `NULL` values in a unique index).
3. Unique: `payment_events(provider, provider_event_id)`.
4. Unique: `provider_events(provider_id, external_event_id)`.
5. Unique: `ledger_transactions(reference)` and scoped idempotency key.
6. Index: `orders(user_id, created_at DESC)`, `orders(status, created_at)` and `orders(provider_id, status)`.
7. Index: `ledger_entries(account_id, created_at)` and `payment_intents(user_id, created_at DESC)`.
8. Foreign keys MUST enforce valid relationships. Deletion rules must protect financial history.
9. MySQL 8 `CHECK` constraints (explicit in reviewed migrations) MUST reject non-positive ledger entry amounts and invalid currency precision.
10. The application MUST use InnoDB transactions for journal posting and reservation operations, with `SELECT … FOR UPDATE` on the wallet row and bounded retry on deadlock/lock-wait timeout.
11. Identifier columns requiring exact comparison (`email_normalized`, `public_reference`, `provider_event_id`, `external_event_id`, `reference`, `idempotency_key`) MUST use `utf8mb4_0900_bin` (or equivalent binary collation).

### 6.4 Wallet balance calculation

The system MUST distinguish **posted balance**, **reserved funds** and **available balance**:

```text
posted_wallet_balance = sum(posted customer-wallet credits)
                       - sum(posted customer-wallet debits)

reserved_balance = sum(active wallet reservations)

available_balance = posted_wallet_balance - reserved_balance
```

`balance_cache_minor` may be maintained for fast dashboard reads, but it MUST be updated in the same transaction as the corresponding ledger/reservation change and periodically reconciled against the ledger calculation. If cache and ledger disagree, the ledger is authoritative and an alert is raised.

### 6.5 Ledger posting model

Use a double-entry journal. Each financial transaction contains one or more ledger entries, and the sum of debits equals the sum of credits for each currency. For example, a successful wallet top-up debits the payment-clearing account and credits the customer's wallet-liability account. An order capture debits the customer's wallet-liability account and credits the appropriate service settlement/revenue account. Exact account mapping is a finance design decision and must be reviewed by an accountant.

**The application MUST NOT update a customer balance by setting a number directly.** It must create a balanced journal transaction and update the cached balance as part of the same database transaction.

## 7. Core workflows and transaction boundaries

### 7.1 Top-up workflow

1. Customer requests a top-up; API validates amount limits and creates a `payment_intent` with a unique internal reference.
2. Backend asks the selected payment adapter to create a payment session.
3. Customer completes payment on the payment provider's hosted/secure flow.
4. Provider sends a webhook. API verifies signature, timestamp and provider reference; event is stored idempotently.
5. Backend queries the provider API where required to confirm final status.
6. A worker posts one balanced ledger transaction and updates wallet cache inside a DB transaction.
7. Notification is queued only after the database transaction commits.
8. Reconciliation checks the payment provider's settlement/report against payment intents and ledger entries.

**Failure rules:** redirect success without backend confirmation does not credit the wallet; repeated webhook does not duplicate credit; unmatched payment enters reconciliation queue; a failed/expired payment intent remains uncredited.

### 7.2 Order placement workflow

1. Client submits `product_id`, validated product inputs and an `Idempotency-Key`.
2. API authenticates user and checks account status, product active state, product policy approval and provider health.
3. Pricing module calculates server-side price and stores a price snapshot.
4. In one InnoDB transaction: lock the wallet row with `SELECT … FOR UPDATE`; calculate available balance; create order; create wallet reservation; create outbox event; persist idempotency response.
5. API returns accepted order reference and current state (normally `queued` or `pending`).
6. Worker reads outbox event and submits the job through the correct provider adapter.
7. Provider reference is stored; provider events or polling update order state.
8. On successful fulfilment, reservation is captured and ledger transaction posted.
9. On confirmed failure/cancellation/expiry, reservation is released or policy refund is posted.
10. Customer receives status notifications after committed state changes.

**Critical implementation rule:** Do not call an external provider while holding a database transaction open. Use the transactional outbox so an order and its work request cannot become inconsistent.

**Locking rule:** MySQL InnoDB deadlocks (error 1213) and lock-wait timeouts (error 1205) MUST be retried a bounded number of times with jitter; retries reuse the same `Idempotency-Key` and never submit directly to a provider.

### 7.3 Provider event workflow

1. Receive callback on a dedicated provider webhook route.
2. Validate signature and timestamp; reject invalid signatures.
3. Store event with a unique provider event ID and minimal encrypted payload/reference.
4. Return a fast acknowledgement after durable storage.
5. Worker processes event once, maps provider status to internal status and validates allowed transition.
6. Update order, event timeline and wallet/refund workflow in a database transaction.
7. Duplicate events are acknowledged but not processed twice.
8. Invalid/unmatched event enters a dead-letter or manual-review queue and raises an alert.

### 7.4 Refund workflow

- Policy service checks product, order state, provider evidence, deadlines and partial completion rules.
- Refund record is created with an immutable calculation basis.
- If automatically eligible, system posts a balanced wallet credit once.
- If manual review is required, it waits for an authorised finance decision.
- Refund status and ledger transaction are linked to the original order and original reservation/debit.
- A failed refund posting is retried idempotently and appears in operations alerts; it must not silently close as refunded.

## 8. Order state machine

### 8.1 Canonical states

| State | Meaning | Typical next states |
|---|---|---|
| `created` | Order row accepted by application. | `queued`, `failed` |
| `queued` | Order is waiting for worker/provider submission. | `submitted`, `failed`, `cancelled` |
| `submitted` | Provider accepted request or returned a provider reference. | `processing`, `fulfilled`, `failed`, `cancellation_requested`, `expired`, `manual_review` |
| `processing` | Provider reports work in progress. | `fulfilled`, `partially_fulfilled`, `failed`, `cancellation_requested`, `expired`, `manual_review` |
| `partially_fulfilled` | Some measurable fulfilment has occurred. | `fulfilled`, `refund_pending`, `manual_review` |
| `fulfilled` | Fulfilment condition met. | `closed` |
| `cancellation_requested` | Cancellation request sent; provider outcome pending. | `cancelled`, `processing`, `fulfilled`, `manual_review` |
| `cancelled` | Cancellation confirmed. | `refund_pending`, `closed` |
| `failed` | Provider or internal failure confirmed. | `refund_pending`, `manual_review`, `closed` |
| `expired` | Permitted time window elapsed. | `refund_pending`, `manual_review`, `closed` |
| `refund_pending` | Refund is being posted/reviewed. | `refunded`, `partially_refunded`, `manual_review` |
| `refunded` | Full eligible refund posted. | `closed` |
| `partially_refunded` | Partial eligible refund posted. | `closed`, `manual_review` |
| `manual_review` | Exception requires authorised review. | Any approved resolution state |
| `closed` | No further routine action expected. | Terminal |

### 8.2 State transition controls

- All state changes MUST go through a central transition service.
- Each transition MUST include source (`customer`, `admin`, `provider`, `worker`, `system`), reason code and timestamp.
- A provider cannot directly set arbitrary internal states; adapters map external states to approved internal transitions.
- Repeated or stale events MUST not move an order backwards.
- A transition that affects money MUST coordinate order status and ledger posting in one InnoDB transaction.
- Manual override requires permission, reason and audit record; completed financial events are corrected through compensating ledger entries, not destructive updates.

## 9. API specification

### 9.1 API conventions

| Item | Standard |
|---|---|
| Base path | `/api/v1` |
| Format | JSON request and response bodies |
| Transport | HTTPS only |
| Authentication | Session cookie for browser flows; scoped bearer API key for external developer clients |
| Request ID | `X-Request-ID` accepted or generated and returned |
| Idempotency | `Idempotency-Key` required for order creation, payment intent creation and other money-affecting writes |
| Pagination | Cursor-based for high-volume lists; bounded page size |
| Dates | ISO 8601 UTC timestamps |
| Amounts | Integer minor units plus `currency_code`; do not send floating-point amounts |
| Errors | Stable machine code, human-readable message, request ID and optional field errors |
| Versioning | Breaking changes require a new API version; additive changes remain backward compatible |

### 9.2 Customer and wallet endpoints

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/v1/me` | Current account and profile summary. | Session / API scope |
| `GET` | `/api/v1/wallet` | Wallet balance, reserved and available amounts. | Customer |
| `GET` | `/api/v1/wallet/transactions` | Cursor-paginated ledger-visible transactions. | Customer |
| `POST` | `/api/v1/payments/intents` | Create a top-up payment intent. | Customer + idempotency |
| `GET` | `/api/v1/payments/intents/{id}` | Retrieve payment status. | Owner / finance scope |
| `GET` | `/api/v1/catalogue` | List active, eligible products. | Public or authenticated as configured |
| `GET` | `/api/v1/catalogue/{productId}` | Get product details and rules. | Public or authenticated as configured |
| `POST` | `/api/v1/orders` | Create an order. | Customer/API scope + idempotency |
| `GET` | `/api/v1/orders` | List own orders. | Customer/API scope |
| `GET` | `/api/v1/orders/{orderId}` | Get own order detail and timeline. | Owner or authorised staff |
| `POST` | `/api/v1/orders/{orderId}/cancel` | Request eligible cancellation. | Owner + order policy |
| `POST` | `/api/v1/support/tickets` | Create support case. | Customer |

### 9.3 Developer API key endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/developer/keys` | List key metadata (never raw secrets). |
| `POST` | `/api/v1/developer/keys` | Create key and display raw secret once. |
| `POST` | `/api/v1/developer/keys/{keyId}/rotate` | Rotate key under defined policy. |
| `DELETE` | `/api/v1/developer/keys/{keyId}` | Revoke key. |
| `GET` | `/api/v1/developer/usage` | View request counts, errors and rate-limit usage. |

### 9.4 Admin endpoint groups

Admin APIs should use dedicated route groups and permission codes, for example:

- `/api/v1/admin/users`
- `/api/v1/admin/products`
- `/api/v1/admin/providers`
- `/api/v1/admin/orders`
- `/api/v1/admin/payments`
- `/api/v1/admin/refunds`
- `/api/v1/admin/reconciliation`
- `/api/v1/admin/support`
- `/api/v1/admin/reports`
- `/api/v1/admin/audit-logs`

Every endpoint MUST enforce RBAC server-side and write audit events for sensitive actions.

### 9.5 Example order request

```http
POST /api/v1/orders
Authorization: Bearer <scoped-api-key>
Content-Type: application/json
Idempotency-Key: 2f1f1d9e-7c84-4f10-a754-5b5e3d0b91e8
```

```json
{
  "product_id": "prd_123456",
  "input": {
    "recipient_reference": "customer-consented-reference",
    "purpose": "first_party_account_verification"
  }
}
```

The example input is illustrative only. Product-specific fields must be defined by the approved product schema. The backend must reject unknown fields, unsupported purpose values and products that have not passed approval.

### 9.6 Example success response

```json
{
  "data": {
    "order_id": "ord_01JEXAMPLE",
    "reference": "VM-2026-00001234",
    "status": "queued",
    "amount_minor": 150000,
    "currency_code": "NGN",
    "created_at": "2026-12-11T07:00:00Z"
  },
  "meta": {
    "request_id": "req_01JEXAMPLE"
  }
}
```

### 9.7 Standard error format

```json
{
  "error": {
    "code": "INSUFFICIENT_AVAILABLE_BALANCE",
    "message": "Your available wallet balance is not enough for this order.",
    "request_id": "req_01JEXAMPLE",
    "fields": []
  }
}
```

### 9.8 Minimum API error codes

| HTTP | Code | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Request fields are invalid. |
| 401 | `UNAUTHENTICATED` | Missing, invalid or revoked credentials. |
| 403 | `FORBIDDEN` | Authenticated actor lacks required permission/scope. |
| 404 | `RESOURCE_NOT_FOUND` | Resource does not exist or is not visible to the caller. |
| 409 | `IDEMPOTENCY_CONFLICT` | Same idempotency key used with a different request body. |
| 409 | `INSUFFICIENT_AVAILABLE_BALANCE` | Available wallet balance is insufficient. |
| 409 | `PRODUCT_UNAVAILABLE` | Product/provider is disabled or unavailable. |
| 422 | `ORDER_NOT_CANCELLABLE` | Current order state does not permit cancellation. |
| 429 | `RATE_LIMITED` | Caller exceeded configured limit. |
| 500 | `INTERNAL_ERROR` | Unexpected server error; details remain in internal logs. |
| 503 | `DEPENDENCY_UNAVAILABLE` | Required provider/dependency is unavailable. |

## 10. External integrations and adapter contracts

### 10.1 Payment adapter interface

Each payment provider adapter SHOULD implement a consistent internal contract:

- `createPaymentIntent(amountMinor, currency, customerReference, callbackUrl, metadata)`
- `verifyPayment(providerReference)`
- `verifyWebhook(headers, rawBody)`
- `normaliseWebhook(rawBody)`
- `fetchSettlementReport(dateRange)` where supported

Provider-specific fields stay within the adapter boundary. The Payments module consumes a normalised result with internal status, amount, currency, provider reference and event identifier.

### 10.2 Service provider adapter interface

An approved service provider adapter SHOULD implement:

- `getCapabilities()`
- `getCatalogue()`
- `getAvailability(productMapping)`
- `submitOrder(orderPayload, idempotencyReference)`
- `getOrderStatus(providerReference)`
- `requestCancellation(providerReference)` where supported
- `verifyWebhook(headers, rawBody)`
- `normaliseEvent(rawBody)`

The adapter must document timeouts, rate limits, retry behaviour, idempotency guarantees, supported statuses, data location and incident contact. Providers that do not supply sufficient evidence or safe failure behaviour should not be connected to production.

### 10.3 Integration resilience

- Use explicit connect/read timeouts and bounded exponential backoff with jitter.
- Do not retry non-idempotent provider submissions unless provider idempotency or reconciliation makes retry safe.
- Use circuit breakers to pause calls after repeated dependency failures.
- Place repeatedly failing jobs into a dead-letter queue with a review workflow.
- Rate-limit outbound requests per provider and per product.
- Health-check providers and expose `healthy`, `degraded`, `disabled` or `unknown` states to operations.
- Do not expose provider credentials or raw technical error payloads to customers.

### 10.4 Webhook security

- Accept webhooks only over HTTPS.
- Verify provider signatures against the raw request body and configured secret.
- Validate timestamp/nonce and reject stale events where the provider supports it.
- Persist event ID and payload reference before acknowledging receipt.
- Enforce a unique constraint on `(provider, event_id)` using an exact-match collation.
- Process events asynchronously and idempotently.
- Never allow a webhook to set a customer wallet balance directly.

## 11. Security, privacy and acceptable use

### 11.1 Application security controls

| Control | Requirement |
|---|---|
| Transport encryption | TLS for all external traffic; redirect or reject insecure requests. |
| Password storage | Use a managed identity provider or a modern password hash such as Argon2id with suitable parameters. Never store plaintext passwords. |
| Sessions | Secure, HttpOnly, SameSite cookies; session rotation; idle and absolute expiry; revoke on logout/security events. |
| CSRF | CSRF protection for cookie-authenticated state-changing requests. |
| CORS | Explicit origin allowlist; no wildcard with credentials. |
| Input validation | DTO/schema validation on every request; reject unexpected fields for sensitive operations. |
| SQL injection | Parameterised queries/ORM; no unsafe string concatenation. |
| XSS | Output escaping, Content Security Policy and safe rendering of customer/provider content. |
| SSRF | Restrict outbound URL fetching; allowlist destinations for any callback/test URL feature. |
| Rate limiting | Apply by IP, account, API key, route and risk context. |
| Secrets | Store API/provider/payment credentials in a secret manager; rotate and scope them. |
| Staff access | MFA, RBAC, least privilege and periodic access review. |
| Audit | Log sensitive admin, financial and security actions with actor and reason. |
| Dependency security | Automated dependency vulnerability and secret scanning in CI. |

### 11.2 Financial security

- No wallet balance change from a browser-only event.
- Use InnoDB row-level locking (`SELECT … FOR UPDATE` on the wallet row) or equivalent serialisation when checking and reserving funds; retry deadlocks/lock-wait timeouts with the same idempotency key.
- Store a unique idempotency record for every payment/order/refund write.
- Reconcile provider payment records and internal journals daily at minimum.
- Use dual approval for high-risk manual adjustments and refunds.
- Separate payment-provider credentials by environment.
- Mask payment references and personal details in general application logs.

### 11.3 Privacy and sensitive message content

- Collect only the data required to deliver an approved service and meet support/accounting obligations.
- Define retention and deletion periods for SMS/email content before activation of any messaging product.
- Encrypt message content and provider payloads at rest where retention is necessary.
- Enforce tenant/order-level access checks on every message retrieval.
- Do not reuse or expose one customer's number, inbox or message content to another customer.
- Do not send message bodies, passwords, OTPs, API keys or identity documents to analytics tools.
- Maintain a documented data-subject request and incident response process.
- Obtain legal/privacy review for Nigeria's applicable data-protection obligations and any cross-border processing before launch.

### 11.4 Acceptable-use enforcement

VerifyMe must implement product-level use restrictions and account controls. The platform must not support:

- Circumventing third-party OTP, identity, age, payment or anti-abuse controls.
- Fake identities, account farms, account takeovers or unauthorised account creation.
- Resale or access to third-party mailbox brands without permission.
- Fake followers, likes, views, reviews, votes or other deceptive engagement.
- Credential harvesting, phishing, spam or unsolicited messaging.
- Any use prohibited by a provider contract, law or destination-platform policy.

The Catalogue module must store the approval status, permitted use statement, policy version and review date for each product. The order endpoint must enforce these restrictions server-side.

## 12. Non-functional requirements and service targets

Targets below are proposed initial service objectives. They must be validated through load testing and operational experience before becoming contractual SLAs.

| Area | Proposed target / requirement | Measurement |
|---|---|---|
| Availability | 99.5% monthly availability for the customer web/API during initial launch, excluding announced maintenance. | Uptime monitor and incident log. |
| API latency | p95 < 500 ms for internal read APIs under agreed baseline load; excludes provider response time. | APM metrics. |
| Page performance | Core public pages target LCP <= 2.5 seconds at the 75th percentile on supported devices/connections. | Real-user monitoring. |
| Order status | Confirmed provider events should become visible to customers within 60 seconds at p95, where provider callback latency permits. | Event timestamps. |
| Initial capacity | Provisional load-test baseline: 100 concurrent active users and 25 API requests/second; revise after demand forecast. | Load-test report. |
| Recovery point | RPO <= 15 minutes for production transactional data, via managed MySQL binary-log point-in-time recovery (PITR). | Backup/PITR configuration and restore test. |
| Recovery time | RTO <= 4 hours for core customer and wallet service. | Disaster recovery exercise. |
| Accessibility | Target WCAG 2.2 AA for key customer journeys. | Automated and manual accessibility tests. |
| Browser support | Current and previous major releases of Chrome, Edge, Firefox and Safari where supported. | Cross-browser test matrix. |
| Data consistency | No duplicate wallet posting; ledger and cached balance reconciled. | Automated financial invariants. |
| Auditability | Financial and privileged actions traceable to actor, time, reason and reference. | Audit review. |
| Scalability | Scale web/API horizontally; workers scale independently by queue depth. | Load and queue-depth tests. |

## 13. Observability, operations and support

### 13.1 Logging requirements

- Use structured JSON logs with timestamp, severity, service, environment, request ID, trace ID and event name.
- Redact secrets, full payment credentials, passwords, message bodies, API keys and unnecessary personal data.
- Include internal order/payment references where useful for support correlation.
- Apply access control and retention policies to logs.

### 13.2 Metrics and dashboards

Minimum dashboards:

1. **Platform:** request rate, p50/p95/p99 latency, 4xx/5xx rate, uptime, database connections and queue depth.
2. **Wallet/finance:** top-up attempts, successful credits, failed payments, pending reconciliation, ledger imbalance, refund count/value and available wallet liabilities.
3. **Orders:** order volume by category, state distribution, provider latency, failure rate, expiry rate and manual-review backlog.
4. **Providers:** provider health, error rate, response time, rate-limit events and last successful sync.
5. **Security:** failed logins, rate-limit triggers, privilege changes, API-key revocations and suspicious activity alerts.

### 13.3 Alerting

Alerts MUST be configured for:

- Ledger transaction imbalance or wallet cache mismatch.
- Duplicate webhook/idempotency anomalies.
- Payment success without corresponding wallet posting beyond the agreed processing window.
- Provider outage, high error rate or stuck order queue.
- Refund posting failure or unusually high refund rate.
- Database/queue saturation, backup failure and elevated 5xx rate.
- Privilege escalation, suspicious admin activity or repeated authentication failures.

### 13.4 Operational runbooks

Before launch, create runbooks for payment mismatch, provider outage, stuck order, refund failure, compromised API key, account takeover report, data incident, database restore and emergency product disable. Every runbook must identify the owner, immediate containment action, evidence to retain and customer communication path.

## 14. Testing and quality requirements

### 14.1 Test layers

| Test type | Required coverage |
|---|---|
| Unit | Pricing, policy, state transitions, ledger calculations, idempotency and permission logic. |
| Integration | MySQL/InnoDB transactions and row locks, Redis queues, payment/provider adapters and webhook processing. |
| Contract | Provider adapter schemas and external API request/response compatibility. |
| End-to-end | Registration, top-up sandbox, order placement, status update, cancellation, refund and support. |
| Security | Authentication, RBAC, IDOR, CSRF, XSS, injection, rate limiting, API-key handling and webhook signature. |
| Load | Concurrent wallet reservation, order submission, API reads, queue throughput and provider timeouts. |
| Recovery | Backup restore, worker restart, outbox replay and dead-letter recovery. |
| Accessibility | Keyboard navigation, labels, focus states, contrast and key screen-reader flows. |

### 14.2 Critical financial test cases

1. Two simultaneous orders must not reserve more than the available wallet balance.
2. Replaying a successful payment webhook must credit the wallet once only.
3. A payment redirect without verified server-side success must not credit the wallet.
4. Same idempotency key and same request returns the original result.
5. Same idempotency key with a different body returns `409 IDEMPOTENCY_CONFLICT`.
6. Provider timeout after submission must reconcile by provider idempotency reference before retry.
7. Failed order releases reservation or posts the correct refund once only.
8. Partial refund calculation must match the stored versioned rule.
9. Ledger debits equal credits for every posted transaction.
10. Reconciliation detects deliberately injected test discrepancies.
11. MySQL deadlock/lock-wait retry preserves single posting and reuses the same idempotency key.
12. `JSON` price snapshots and input payloads round-trip exactly (including Unicode and `null` values).

### 14.3 Critical security test cases

- Customer A cannot retrieve Customer B's wallet, orders, support tickets or message records by changing IDs.
- Support staff cannot adjust wallet entries or change provider pricing.
- Revoked API keys cannot authenticate.
- A forged webhook signature is rejected and does not change money/order state.
- A replayed webhook does not repeat business effects.
- Admin actions without MFA or permission are denied server-side.
- Secrets and message content do not appear in logs or analytics payloads.

### 14.4 Definition of Done

A feature is complete only when:

- Acceptance criteria are met and product owner signs off.
- Unit, integration and relevant end-to-end tests pass.
- Permission, validation, failure and empty states are implemented.
- API and data changes are documented and migration-reviewed.
- Logs, metrics and alerts exist for critical workflows.
- Security/privacy review is complete for sensitive data paths.
- No critical/high unresolved vulnerability affects the feature.
- User-facing help/policy text is updated where behaviour changes.

## 15. CI/CD, environments and release management

### 15.1 Branch and release process

- Use protected `main` branch and feature branches with pull requests.
- Require review for changes affecting finance, authentication, provider integrations or access control.
- Run formatting, lint, type checking, tests, dependency scan and build in CI.
- Deploy automatically to staging after approved merge; production release requires a controlled approval.
- Use versioned database migrations and backward-compatible rollout patterns.
- Feature flags control new product categories and provider activation.
- Maintain rollback instructions for application releases and safe forward-fix procedures for database migrations.

### 15.2 Environments

| Environment | Data | Credentials | Purpose |
|---|---|---|---|
| Local | Synthetic/seeded | Local-only | Developer iteration. |
| CI | Ephemeral test data | Test secrets | Automated test execution. |
| Staging | Synthetic or masked data | Sandbox integrations | End-to-end validation and product review. |
| Production | Real user data | Production secrets | Live service. |

Production data must not be copied into developer laptops or staging without an approved masking process. No live wallet money or provider orders may be generated from local/CI environments.

### 15.3 Database migration rules

- Every schema change requires a reviewed, versioned migration (Prisma Migrate or equivalent).
- Prefer additive migrations first; remove obsolete fields only after application versions no longer use them.
- Back up before risky production migrations.
- Test migrations, MySQL online-DDL/lock behaviour and rollback/forward-fix approach in staging.
- Financial tables must never be rebuilt or truncated as part of a routine deployment.

## 16. Delivery phases and engineering milestones

| Phase | Engineering scope | Exit criteria |
|---|---|---|
| 0. Discovery and controls | Confirm target users, product boundaries, provider permissions, payment provider, privacy requirements, stack and threat model. | Architecture decisions recorded; provider-gated products clearly disabled. |
| 1. Foundation | Repository, CI/CD, environments, design system, auth, RBAC, database, audit logging and monitoring. | User can register/login; environment and security baseline pass. |
| 2. Wallet and payment sandbox | Ledger, reservations, payment intent, webhook verification, reconciliation and receipts. | All critical financial tests pass; no duplicate posting. |
| 3. Catalogue and order core | Catalogue, pricing snapshots, order state machine, outbox, workers and customer order history. | End-to-end sandbox order works with safe retries. |
| 4. Admin operations | User lookup, provider health, order search, disable controls, refund review, reports and audit view. | Operations can resolve routine issues without direct DB edits. |
| 5. Approved provider pilot | One low-risk, authorised provider integration and associated policy controls. | Provider contract/use-case approved; fulfilment, timeout and refund tests pass. |
| 6. Developer API | API keys, scopes, rate limiting, idempotency, OpenAPI docs and usage reports. | API parity and security tests pass. |
| 7. Hardening and beta | Load, penetration/security review, restore test, support runbooks and controlled beta. | Launch gates pass and product owner approves release. |

### 16.1 MVP recommendation

The first release should prove the financial and operational core before expanding the product catalogue. Recommended MVP: responsive public site, secure accounts, customer dashboard, NGN wallet ledger, one verified payment method, transaction history, central order engine, one authorised low-risk provider integration, refund flow, basic admin console, audit logging, support intake and monitoring. Additional service categories and public API access should be enabled only after their respective approval and reliability gates pass.

## 17. Technical risks, assumptions and open decisions

| Risk / assumption | Impact | Required action / decision |
|---|---|---|
| Provider permission is not confirmed | Product may be unlawful, contractually prohibited or unavailable. | Obtain written authorisation and documented use restrictions before activation. |
| Payment provider not selected | Payment flow and settlement design may change. | Complete provider onboarding, webhook review, settlement and chargeback assessment. |
| Financial ledger design not reviewed | Wallet liability/accounting errors. | Have finance/accounting reviewer approve chart of accounts and journal mapping. |
| Product use case too broad | Abuse, provider termination or policy violations. | Define permitted use at product level and enforce it server-side. |
| Team experience is limited | Delivery, security and maintenance risk. | Use a small MVP, code review, managed services and a technical lead review. |
| Message content retention undefined | Privacy and breach exposure. | Complete retention schedule and data protection review before enabling messaging products. |
| Pricing and fees undecided | Incorrect margin and customer disclosure. | Model provider cost, payment fees, tax and refund cost per product. |
| Scale assumptions unknown | Under/over-engineered system. | Validate baseline with load test and usage forecast. |

### 17.1 Decisions required before implementation sign-off

1. Confirm the first target customer group: individuals, businesses, developers or a defined subset.
2. Confirm which product category and exact use case is eligible for the first pilot.
3. Identify provider(s), written permissions, sandbox access, SLA and data-processing terms.
4. Select payment processor and confirm settlement, fee, webhook and chargeback details.
5. Confirm whether the initial wallet is non-withdrawable and obtain relevant legal/accounting review.
6. Approve wallet top-up limits, pricing rules, margin model and refund deadlines.
7. Confirm hosting region, database backup capability, retention policy and incident contacts.
8. Approve the provisional performance targets and load profile.
9. Assign technical owner, finance reviewer, operations owner and privacy/legal reviewer.
10. Confirm the managed MySQL-compatible provider, region, PITR retention and foreign-key/`CHECK` constraint support.

## 18. Launch acceptance gates

VerifyMe MUST NOT launch paid production transactions until all P0 gates below are satisfied.

| Gate | Required evidence | Owner |
|---|---|---|
| Product/legal scope | Approved permitted-use policy, provider rights and product-level approval register. | Product owner + legal/compliance reviewer |
| Payments | Live payment account approved; signed webhooks; server-side verification; reconciliation procedure. | Finance + engineering |
| Wallet | Balanced ledger tests, concurrency tests, idempotency tests and balance reconciliation. | Backend lead + finance |
| Orders | State machine, outbox, worker retries, provider timeout handling and manual review path. | Backend/operations |
| Security | MFA for staff, RBAC, secrets management, access review and security test results. | Technical lead/security |
| Privacy | Data inventory, retention rules, processor agreements and incident process. | Privacy/legal reviewer |
| Operations | Admin disable control, alerting, runbooks, support ownership and refund review process. | Operations |
| Recovery | Verified MySQL binary-log/PITR backups and a successful restore exercise. | DevOps/technical lead |
| Quality | Automated tests, staging sign-off, load test and no unresolved critical/high defects. | QA + product owner |

## 19. Glossary

| Term | Definition |
|---|---|
| API | Application Programming Interface used by software clients to access backend functions. |
| ACID | Database transaction properties: atomicity, consistency, isolation and durability. |
| Idempotency | Guarantee that repeating a request/event does not repeat its business effect. |
| Ledger | Immutable financial journal used to determine wallet balances and trace money movement. |
| Reservation | Temporary hold on wallet funds while an order is being fulfilled. |
| Outbox pattern | Persisting a business change and a message-to-publish in the same database transaction. |
| RBAC | Role-Based Access Control. |
| RPO | Recovery Point Objective: maximum acceptable data loss measured in time. |
| RTO | Recovery Time Objective: target time to restore service after an incident. |
| Webhook | Server-to-server event notification from an external provider. |
| Provider adapter | Internal interface that normalises one external provider's API/events. |
| PII | Personally identifiable information. |
| WAF | Web Application Firewall. |

## 20. References and limitations

This Technical PRD is based on the VerifyMe Product Requirements Document (PRD/PDR) Version 1.0 created for this project. The underlying product concept was informed by a public-facing review of a benchmark platform, but this document specifies VerifyMe as a separate proposed product. No source code, private admin area, supplier contract, payment credentials, production database or live provider integration was inspected. Provider availability, commercial terms, licensing, legal requirements and destination-platform permissions must be independently confirmed before implementation or launch.

**Approval record**

| Role | Name | Approval / date |
|---|---|---|
| Product owner |  |  |
| Technical lead |  |  |
| Backend lead |  |  |
| Finance reviewer |  |  |
| Security/privacy reviewer |  |  |
| Operations owner |  |  |

## 21. Database platform appendix — MySQL 8 (InnoDB)

This appendix records the database platform decision (see §1 and §17.1) and the concrete mapping used by the implementation.

### 21.1 Decision and rationale

- Local development and staging/production use **MySQL 8 (InnoDB)**; 8.4 LTS is recommended for new installations.
- Managed production options: **AWS RDS/Aurora MySQL** or **Azure Database for MySQL Flexible Server**, selected for binary-log PITR, private networking and full foreign-key/`CHECK` constraint support.
- Rationale: preserves every P0 financial invariant (multi-row ACID transactions, unique constraints, foreign keys, `SELECT … FOR UPDATE` row locking, append-only ledger) while allowing native Windows local installation without hardware virtualization or Docker Desktop.
- Docker Compose (`docker-compose.yml`) remains available for developers and CI with virtualization; it is an optional packaging method, not an architectural requirement.

### 21.2 Type and feature mapping

| Concern | Implementation in MySQL 8 |
|---|---|
| Connection | `DATABASE_URL=mysql://user:password@localhost:3306/verifyme` |
| Prisma datasource | `provider = "mysql"` |
| Primary keys | Application-generated UUIDv4 in `CHAR(36)` (`@default(uuid())` in Prisma) |
| Timestamps | `DATETIME(6)` interpreted as UTC; no `timestamptz` |
| Money | `BIGINT` integer minor units (kobo); no floating-point amounts |
| Status/enums | MySQL `ENUM` columns (Prisma `enum`) or reference tables |
| Structured data | `JSON` columns for `input_schema`, `price_snapshot`, `input_payload`, `calculation_basis`, `response_ref`, `scopes`, `outbox_events.payload`, `audit_logs.metadata`, `platform_settings.value`; generated columns for indexed paths |
| Exact-match identifiers | `utf8mb4_0900_bin` collation on `email_normalized`, `public_reference`, `provider_event_id`, `external_event_id`, `reference`, `idempotency_key` |
| Constraints | `PRIMARY KEY`, `UNIQUE`, `FOREIGN KEY`, explicit `CHECK (amount_minor > 0)` in migrations |
| Reservation locking | `SELECT id FROM wallets WHERE id = ? FOR UPDATE` inside an InnoDB transaction; bounded retry on errors 1213/1205 |
| Queue | Redis with BullMQ is unchanged; outbox events are committed in the same InnoDB transaction as the business change |

### 21.3 Local development setup (without Docker)

**Option A — native MySQL service (requires administrator/UAC approval):**

1. Install MySQL 8.4 LTS (`winget install Oracle.MySQL` on Windows, or the platform equivalent).
2. Create the `verifyme` database and least-privilege local user consistent with `.env.example` (plus `CREATE`/`DROP` on `*.*` if using Prisma Migrate's shadow database).

**Option B — portable user-profile MySQL (no administrator rights, no Docker):**

1. Download the official `mysql-8.4.x-winx64.zip` archive and extract it under the user profile (for example `%LOCALAPPDATA%\Programs\MySQL-8.4`).
2. Initialise a data directory with `mysqld --initialize-insecure --basedir=... --datadir=...` and start `mysqld` with `--port=3306 --bind-address=127.0.0.1 --character-set-server=utf8mb4 --collation-server=utf8mb4_0900_bin`.
3. Connect as `root` (empty password by default), create the `verifyme` database with `utf8mb4_0900_bin`, and create the `verifyme` local user/password matching `.env.example`.

**Common steps (both options):**

4. Set `DATABASE_URL` in `.env` to `mysql://verifyme:verifyme@localhost:3306/verifyme`.
5. Run `npm run db:migrate`, then `npm run db:seed`.
6. Run the API, web and worker processes with `npm run dev` (or start the API and web separately; the worker additionally needs a Redis-compatible service on `localhost:6379`).

---

**End of document — VerifyMe Technical PRD, Version 1.0**
