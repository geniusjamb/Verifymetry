# VerifyMe

## Product Requirements Document (PDR / PRD)

**Version:** 1.0  
**Prepared:** 10 December 2026  
**Status:** Draft for product, design and engineering review

A functional and delivery specification for a prepaid digital-services marketplace with customer accounts, a shared wallet, provider-connected products, order management, administration and a developer API.

| **DOCUMENT FIELD**        | **DETAIL**                                                                                                         |
|---------------------------|--------------------------------------------------------------------------------------------------------------------|
| Product name              | VerifyMe                                                                                                           |
| Document type             | Product Requirements Document (PDR / PRD)                                                                          |
| Version                   | 1.0 - Initial working specification                                                                                |
| Prepared                  | 10 December 2026                                                                                                   |
| Status                    | Draft for product, design and engineering review                                                                   |
| Primary market assumption | Nigeria; NGN as the initial display and wallet currency                                                            |
| Reference baseline        | Public-facing review of the benchmark website and available documentation; VerifyMe is a distinct proposed product |

> **IMPORTANT SCOPE NOTE**
>
> This document specifies a proposed VerifyMe product. It is not evidence of an existing implementation, supplier agreement, operating licence or affiliation with the reference website. Product categories that depend on third-party platforms or personal data are subject to provider authorisation, legal review and acceptable-use controls.

# **00 Document control**

| **ITEM**       | **DETAIL**                                                                                                                         |
|----------------|------------------------------------------------------------------------------------------------------------------------------------|
| Purpose        | Define what VerifyMe should do, who it serves, how key journeys work and how delivery will be accepted.                            |
| Audience       | Founder/product owner, UI/UX designer, frontend and backend engineers, QA, operations, support and compliance advisers.            |
| Document owner | VerifyMe product owner (to be assigned).                                                                                           |
| Review cycle   | Review at the end of discovery, before development sign-off, and before launch.                                                    |
| Change control | Material changes to scope, money movement, provider behaviour or data handling must be recorded and approved by the product owner. |

# **00 Contents**

- 1\. Executive summary

- 2\. Product vision, problem and objectives

- 3\. Scope, non-goals and release boundaries

- 4\. Users, roles and permissions

- 5\. Product structure and navigation

- 6\. Functional requirements

- 7\. Key user journeys and workflows

- 8\. Business rules and order lifecycle

- 9\. Data and records requirements

- 10\. Integrations and technical approach

- 11\. Non-functional requirements

- 12\. Security, privacy and acceptable use

- 13\. Analytics and success measures

- 14\. Acceptance criteria and launch gates

- 15\. Delivery roadmap and dependencies

- 16\. Risks, assumptions and open decisions

- Appendix A. Glossary and reference basis

> **HOW TO READ THIS DOCUMENT**
>
> “Must” requirements are release-critical. “Should” requirements are strongly recommended. “Could” requirements are optional or later-phase enhancements. Any item marked “subject to approval” must not be released until its provider, legal and policy conditions have been confirmed.

# **01 Executive summary**

VerifyMe is proposed as a prepaid digital-services marketplace. It brings multiple eligible services into one customer account and one shared wallet. Customers browse a catalogue, fund their wallet, place orders, track fulfilment, view receipts and contact support. Administrators manage customers, payments, product availability, pricing, providers, refunds, service quality and reporting.

The reference model groups its public offer into three categories: phone-number/SMS services, temporary email inboxes and social-media engagement services. VerifyMe may use this structure as a starting point, but each category must pass provider-authorisation, platform-policy, privacy and legal checks before it is enabled. A product must never be marketed or configured to bypass another service’s security controls, create deceptive identities or manipulate platform engagement.

The critical product foundation is not the landing page. It is the combination of a reliable wallet ledger, verified payment processing, a central order engine, authorised provider integrations, accurate status updates, refund automation and administrative controls. The website and API must use the same underlying business rules and records.

> **PRODUCT DEFINITION**
>
> One account. One auditable wallet. A catalogue of approved services. One central order engine. One operational console. A secure API using the same rules as the website.

# **02 Product vision, problem and objectives**

## **2.1 Vision**

Make it simple for customers and approved business users to discover, purchase and monitor legitimate digital services through a transparent, reliable and locally accessible platform.

## **2.2 Customer problem**

- Customers may need several different digital services but do not want to manage separate accounts, payment methods and order histories for each supplier.

- Customers need clear pricing, availability, order status, service validity and refund information before spending money.

- Developers and businesses need a consistent, documented way to access approved services programmatically.

- Operators need visibility into supplier performance, payment reconciliation, order failures, customer issues and product margins.

## **2.3 Product objectives**

- Provide a clear, responsive public website and customer dashboard.

- Use one wallet across all enabled product categories, with a complete and auditable ledger.

- Confirm payments before crediting funds and prevent duplicate credits or debits.

- Create a central order engine with explicit, traceable order states.

- Integrate only authorised, reliable providers and display availability accurately.

- Automate eligible refunds while supporting controlled review for exceptions.

- Give administrators operational controls without requiring code changes for routine catalogue updates.

- Offer an API that enforces the same pricing, wallet, order, safety and permission rules as the website.

## **2.4 Product principles**

| **PRINCIPLE**           | **REQUIREMENT**                                                                                        |
|-------------------------|--------------------------------------------------------------------------------------------------------|
| Trust before conversion | Show accurate costs, eligibility, delivery expectations and refund rules before purchase.              |
| One source of truth     | Wallet, catalogue, order and refund records are shared across web, admin and API.                      |
| Authorised supply only  | A service remains disabled until its provider rights and permitted use are checked.                    |
| Money must reconcile    | Every movement is recorded, traceable and protected against duplicate processing.                      |
| Fail safely             | When a provider is unavailable or uncertain, pause new orders rather than silently charging customers. |
| Privacy by design       | Collect the minimum data required and restrict staff access by role.                                   |
| Operational visibility  | Provide administrators with health, failure, reconciliation and audit information.                     |

# **03 Scope, non-goals and release boundaries**

## **3.1 In-scope product capabilities**

- Public marketing website, service catalogue previews, FAQs and support/policy pages.

- Customer registration, authentication, profile management and account security.

- Customer dashboard, shared NGN wallet, funding flow, receipts and transaction history.

- Product catalogue and order workflows for each category that has passed authorisation review.

- Order tracking, notifications, cancellation rules, refunds and support requests.

- Admin console for users, payments, catalogues, orders, providers, refunds, support, reporting and settings.

- Developer API and key management for approved integrations.

- Operational logging, monitoring, reconciliation and security controls.

## **3.2 Non-goals for the initial release**

- Building or operating a mobile app; the first release is a responsive website.

- Operating a telecommunications network or claiming ownership of third-party number inventory.

- Offering access to third-party mailbox brands without explicit contractual rights and technical authorisation.

- Selling fake followers, likes, views, reviews or any engagement intended to deceive users or violate platform rules.

- Bypassing OTP checks, anti-abuse systems, account limits, identity checks or other security controls on third-party platforms.

- Offering cash withdrawal or peer-to-peer wallet transfers unless separately approved, licensed and designed.

## **3.3 Release boundary**

A catalogue item may be visible as “Coming soon” or remain hidden until its provider contract, permitted use, price, service-level expectation, privacy impact and refund rules are confirmed. The product team must not treat a visually completed screen as approval to sell the underlying service.

> **RELEASE CONTROL**
>
> The initial release should launch with a small set of verified, low-risk products rather than every advertised category. Products with unresolved legality, platform-policy, provider-rights or abuse concerns must remain disabled.

# **04 Users, roles and permissions**

| **ROLE**                      | **NEEDS**                                                                       | **PERMISSIONS / LIMITS**                                                                                         |
|-------------------------------|---------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| Visitor                       | Understand the offer, browse public information and decide whether to register. | View public pages, FAQs, policies and catalogue previews; cannot place paid orders.                              |
| Customer                      | Fund a wallet, buy approved services, monitor orders and receive support.       | Manage own profile, wallet top-ups, orders, receipts, eligible cancellations and support tickets.                |
| Developer customer            | Connect an approved application to VerifyMe.                                    | Create/revoke own API keys, view docs and usage; API actions remain limited to own account and allowed services. |
| Support agent                 | Help customers resolve account, payment and order issues.                       | View permitted customer/order data; cannot independently edit wallet balances or change supplier pricing.        |
| Operations manager            | Manage service availability and fulfilment.                                     | Manage catalogue, provider health and order exceptions within assigned permissions.                              |
| Finance operator              | Reconcile payments, refunds and wallet liabilities.                             | Review ledger and payment records; financial adjustments require policy-based approval.                          |
| Administrator                 | Configure platform operations and users.                                        | Role-based administrative access; sensitive actions logged and, where appropriate, require dual approval.        |
| System / provider integration | Exchange payment and fulfilment events.                                         | Machine credentials only; scoped access, signed webhooks, idempotency and audit logging.                         |

## **4.1 Permission model**

- Use role-based access control (RBAC); staff must receive only the permissions needed for their work.

- Require multi-factor authentication for staff and administrators.

- Log sensitive actions such as account restrictions, catalogue changes, pricing changes, refunds, manual ledger adjustments and API-key administration.

- Use dual approval for high-value refunds, exceptional wallet credits and manual financial adjustments.

- Never allow support staff to directly overwrite a customer balance. Corrections must be ledger transactions with reason, reference and approver.

# **05 Product structure and navigation**

| **AREA**           | **PAGES / FUNCTIONS**                                                                                                                            |
|--------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| Public website     | Home; Services; Pricing; How It Works; FAQ; Help Centre; Contact; Terms; Privacy; Refund Policy; Acceptable Use.                                 |
| Authentication     | Register; Login; Logout; Forgot Password; Reset Password; Email Verification; Session Management.                                                |
| Customer dashboard | Overview; Numbers (if enabled); Emails (if enabled); Approved Promotions (if enabled); Wallet; Transactions; Orders; API Keys; Profile; Support. |
| Wallet and payment | Top Up; Payment Method; Checkout; Transfer Instructions; Payment Status; Receipt; Refund History.                                                |
| Developer portal   | API Overview; API Documentation; API Key Management; Usage Limits; Activity and Error Logs.                                                      |
| Administration     | Overview; Users; Wallet Ledger; Payments; Catalogues; Orders; Providers; Refunds; Support; Reports; API; Staff Roles; Settings; Audit Log.       |

## **5.1 Global navigation requirements**

- The public website must present a clear primary action to register or sign in.

- Logged-in users must see their wallet balance and a visible path to add funds.

- Product categories must be easy to distinguish and searchable where catalogue size requires it.

- Order history and support must be accessible from the customer workspace.

- Navigation must work on desktop, tablet and mobile screen sizes.

# **06 Functional requirements**

The requirements below define the baseline product behaviour. Priority labels are: Must (required for release), Should (strongly recommended), Could (later enhancement).

## **6.1 Public website and discovery**

**WEB-01 Responsive public pages \[Must\]**

> The platform shall provide responsive Home, Services, How It Works, FAQ, Help and legal/policy pages.
>
> **Acceptance:** Core content is usable at 360px mobile width and common desktop widths; no horizontal overflow.

**WEB-02 Clear product explanations \[Must\]**

> Each enabled category shall explain what is offered, eligibility, price basis, availability, delivery expectations and applicable restrictions.
>
> **Acceptance:** A visitor can understand the service before creating an order.

**WEB-03 Catalogue preview and search \[Should\]**

> Visitors may browse approved catalogue previews; search and filters shall return only active and eligible items.
>
> **Acceptance:** Disabled products cannot be purchased or exposed as available.

**WEB-04 Trust and policy links \[Must\]**

> The site shall link to current Terms, Privacy, Refund and Acceptable Use documents.
>
> **Acceptance:** Policy pages are reachable from the footer and relevant checkout/order screens.

## **6.2 Authentication and customer accounts**

**AUTH-01 Customer registration \[Must\]**

> The platform shall create a customer account using the approved registration fields and verify the email address before sensitive activity.
>
> **Acceptance:** Duplicate accounts using the same unique email are rejected or handled by a documented recovery flow.

**AUTH-02 Secure sign-in \[Must\]**

> The platform shall support secure login, logout, password reset and session expiry.
>
> **Acceptance:** Invalid credentials do not reveal whether an unrelated account exists; sessions can be revoked.

**AUTH-03 Profile management \[Should\]**

> Customers shall view and update permitted profile details and account preferences.
>
> **Acceptance:** Changes are validated and sensitive changes may require re-authentication.

**AUTH-04 Account restriction \[Must\]**

> The system shall allow authorised staff to suspend or restrict accounts with a recorded reason.
>
> **Acceptance:** A restricted account cannot place new orders; staff actions appear in the audit log.

## **6.3 Customer dashboard**

**DASH-01 Dashboard overview \[Must\]**

> The dashboard shall show current wallet balance, recent orders, recent transactions, service shortcuts and relevant alerts.
>
> **Acceptance:** Displayed figures match the underlying ledger and order records.

**DASH-02 Order history \[Must\]**

> Customers shall search/filter their own orders and open an order detail view.
>
> **Acceptance:** A customer can never retrieve another customer’s records by changing an identifier.

**DASH-03 Transaction history \[Must\]**

> Customers shall view wallet credits, debits, refunds and adjustments with date, amount, status and reference.
>
> **Acceptance:** Every visible transaction has a unique reference and clear transaction type.

## **6.4 Approved product catalogues**

**CAT-01 Provider-fed catalogue \[Must\]**

> Product items shall be sourced from approved provider records and display active status, price, eligibility and availability.
>
> **Acceptance:** The frontend does not invent inventory or show stale availability as guaranteed.

**CAT-02 Service detail \[Must\]**

> Each product detail shall explain input requirements, validity, delivery conditions, cancellation rules and refund eligibility.
>
> **Acceptance:** The customer sees material conditions before confirmation.

**CAT-03 Immediate service switch-off \[Must\]**

> Authorised operations staff shall be able to disable a product or provider without a code deployment.
>
> **Acceptance:** Disabled items cannot accept new purchases; existing orders remain visible and are handled by policy.

**NUM-01 Phone-number/SMS service \[Subject to approval\]**

> If approved, the customer may select a permitted service and country, review live availability and price, place an eligible order and monitor its delivery window.
>
> **Acceptance:** A sale is possible only when provider rights, permitted use and the target service’s rules have been assessed.

**NUM-02 SMS event display \[Subject to approval\]**

> If approved, incoming message events shall appear only in the relevant customer order, with sensitive content access controlled and retained only as necessary.
>
> **Acceptance:** Only the owning customer and authorised staff can access the order message; retention rules are applied.

**EMAIL-01 Managed email inbox \[Subject to approval\]**

> If approved, a customer may purchase an inbox/domain product that VerifyMe is authorised to operate or resell.
>
> **Acceptance:** The product uses domains/accounts under VerifyMe control or a documented authorised provider agreement.

**EMAIL-02 Inbox message viewer \[Subject to approval\]**

> The customer may view permitted incoming messages and message details for the purchased inbox.
>
> **Acceptance:** Access is isolated per customer/order; message data is protected and deleted under retention policy.

**PROMO-01 Promotion/engagement category \[Subject to approval\]**

> The platform may list only promotion services that are authorised and consistent with the destination platform’s terms.
>
> **Acceptance:** No fake engagement, deceptive metrics, fake reviews, credential collection or policy evasion is enabled.

**PROMO-02 Promotion order tracking \[Should\]**

> Approved promotion orders shall show the destination URL, allowed campaign input, quantity/budget where applicable and fulfilment status.
>
> **Acceptance:** Credentials are not requested; the order records the permitted scope and delivery evidence.

## **6.5 Wallet and payments**

**WAL-01 Single shared wallet \[Must\]**

> Each customer shall have one wallet balance in the configured platform currency, initially NGN.
>
> **Acceptance:** All enabled product categories use the same wallet and ledger.

**WAL-02 Ledger-based accounting \[Must\]**

> Every credit, debit, reservation, release and refund shall be represented by an immutable ledger entry.
>
> **Acceptance:** The displayed balance can be reconstructed from posted ledger entries.

**WAL-03 Verified top-up \[Must\]**

> Wallet credits shall be posted only after verified confirmation from the payment provider or controlled bank reconciliation.
>
> **Acceptance:** Unverified redirects or client-side success screens never credit a wallet.

**WAL-04 Duplicate-event protection \[Must\]**

> Payment and provider callbacks shall be idempotent and prevent repeated processing.
>
> **Acceptance:** A repeated webhook with the same event/reference does not create a second credit/debit.

**WAL-05 Order funding check \[Must\]**

> Before order acceptance, the system shall validate available funds and reserve or debit the required amount atomically.
>
> **Acceptance:** Concurrent requests cannot spend the same balance twice.

**WAL-06 Receipt generation \[Should\]**

> The platform shall provide a receipt or transaction confirmation with reference, date, amount and transaction type.
>
> **Acceptance:** Customer can open or download the receipt from transaction details.

**WAL-07 Wallet withdrawal policy \[Must\]**

> The platform shall clearly state whether withdrawal or transfer is supported. For initial scope, wallet-to-wallet transfers and cash withdrawals are disabled unless separately approved.
>
> **Acceptance:** The interface and policies do not imply a withdrawal feature that does not exist.

## **6.6 Orders and fulfilment**

**ORD-01 Central order record \[Must\]**

> Every website or API purchase shall create one central order record with customer, product, price snapshot, provider, status and timestamps.
>
> **Acceptance:** The order is visible in the same account regardless of where it was created.

**ORD-02 Order status history \[Must\]**

> The platform shall record each valid status transition with timestamp and source.
>
> **Acceptance:** Support and operations can inspect the order timeline.

**ORD-03 Provider status synchronisation \[Must\]**

> The system shall receive provider callbacks or poll status as appropriate and reconcile them with internal order state.
>
> **Acceptance:** Provider errors, delays and unknown states are visible to operations.

**ORD-04 Customer cancellation \[Must\]**

> Customers may cancel only products and order states for which cancellation is supported by policy and provider capability.
>
> **Acceptance:** The cancel action is hidden or disabled when not eligible.

**ORD-05 Order detail \[Must\]**

> Order detail shall show product, amount, order reference, timestamps, current status, relevant fulfilment details and support/refund path.
>
> **Acceptance:** The customer can understand what happened without relying on staff-only data.

## **6.7 Refunds and exceptions**

**REF-01 Policy-driven automatic refund \[Must\]**

> The system shall evaluate refund eligibility based on product, provider result, order state, deadlines and policy.
>
> **Acceptance:** Refund amount and reason are stored and linked to the original order.

**REF-02 Partial refund \[Should\]**

> Where partial fulfilment is supported, the system shall calculate the refundable undelivered portion using the agreed pricing rule.
>
> **Acceptance:** The calculation is visible to authorised staff and traceable to delivered quantity/value.

**REF-03 Manual refund review \[Must\]**

> Authorised finance staff may review exceptions and approve/refuse manual refunds within defined limits.
>
> **Acceptance:** Reason, actor, approver and ledger entry are recorded.

**REF-04 Refund notification \[Should\]**

> Customers shall receive an in-app and, where configured, email notification when a refund is created or updated.
>
> **Acceptance:** Notification contains the amount, reason category and transaction reference.

## **6.8 Notifications and support**

**MSG-01 Transactional notifications \[Should\]**

> The platform shall notify customers of relevant account, payment, order, expiry and refund events.
>
> **Acceptance:** Messages contain no unnecessary personal or secret information.

**SUP-01 Support request \[Must\]**

> Customers shall submit a support request linked to an order or transaction where relevant.
>
> **Acceptance:** A ticket reference and status are visible to the customer.

**SUP-02 Support workflow \[Should\]**

> Staff shall assign, update, escalate and resolve customer tickets with internal notes and an auditable timeline.
>
> **Acceptance:** Customers see public replies and status, not internal notes.

## **6.9 Developer API**

**API-01 API key lifecycle \[Must\]**

> Eligible customers shall create, view the key prefix, rotate and revoke API keys. Full key material is shown once at creation.
>
> **Acceptance:** Revoked keys stop working; secrets are not stored or logged in plaintext.

**API-02 Shared business rules \[Must\]**

> API actions shall use the same wallet checks, catalogue eligibility, order state machine and acceptable-use rules as the website.
>
> **Acceptance:** API cannot bypass product restrictions or balance checks.

**API-03 Documented endpoints \[Should\]**

> API documentation shall define authentication, endpoint purpose, parameters, response schema, error codes, rate limits and examples.
>
> **Acceptance:** A developer can complete a basic sandbox integration using the docs.

**API-04 Rate limits and monitoring \[Must\]**

> The API shall apply per-key/customer rate limits and record request outcomes.
>
> **Acceptance:** Abnormal usage can be throttled or revoked by authorised staff.

## **6.10 Administration and reporting**

**ADM-01 Operations overview \[Must\]**

> The admin dashboard shall show customers, orders, payments, wallet liabilities, refunds, provider health and alerts.
>
> **Acceptance:** Figures reconcile to the source records and show the reporting period.

**ADM-02 User management \[Must\]**

> Staff shall search accounts and view relevant customer, order, payment and support history according to permissions.
>
> **Acceptance:** Sensitive fields are masked unless access is necessary and authorised.

**ADM-03 Provider management \[Must\]**

> Staff shall configure approved provider credentials, product mappings, availability, supplier costs and health checks.
>
> **Acceptance:** Secrets are encrypted and never exposed in ordinary interface logs.

**ADM-04 Pricing controls \[Must\]**

> Authorised staff shall configure price, fees, margin rules and effective dates.
>
> **Acceptance:** Orders retain the price snapshot that applied at the time of purchase.

**ADM-05 Audit log \[Must\]**

> The system shall log sensitive administrative actions, including actor, action, target, time and reason.
>
> **Acceptance:** Audit events are append-only for ordinary users and exportable to authorised reviewers.

**ADM-06 Operational reports \[Should\]**

> Finance and operations users shall review sales, supplier costs, gross margin, refunds, failed orders and payment reconciliation.
>
> **Acceptance:** Reports can be filtered by date range and product category.

# **07 Key user journeys and workflows**

## **7.1 New customer onboarding**

> **1.** Visitor opens the homepage and reviews the service categories and policies.
>
> **2.** Visitor selects Create Account and submits required registration details.
>
> **3.** System validates the details and verifies the email address.
>
> **4.** Customer signs in and lands on the dashboard.
>
> **5.** Customer sees the wallet balance (zero until funded), product shortcuts and a clear top-up action.

## **7.2 Wallet top-up**

> **1.** Customer selects Add Funds and enters an amount within configured limits.
>
> **2.** System displays available payment methods, fees (if any) and the final amount.
>
> **3.** Customer completes payment with the payment provider or follows controlled transfer instructions.
>
> **4.** Backend verifies the payment event/reference and checks idempotency.
>
> **5.** System posts one credit ledger entry, updates the wallet balance and creates a receipt.
>
> **6.** Customer receives confirmation; failed or pending payments remain clearly labelled and are not credited.

## **7.3 Purchase and fulfilment**

> **1.** Customer browses an enabled catalogue item and opens its detail page.
>
> **2.** System displays live/last-updated availability, price, requirements, estimated timing and refund conditions.
>
> **3.** Customer confirms the order. Backend validates account status, item eligibility, provider health and wallet funds.
>
> **4.** Backend creates the order and atomically reserves or debits the funds.
>
> **5.** Provider receives the authorised fulfilment request.
>
> **6.** Provider events update the order timeline; customer sees status changes.
>
> **7.** On completion, the order is closed. On failure, cancellation, expiry or partial completion, the refund rules are evaluated.

## **7.4 Support and dispute**

> **1.** Customer opens an order or transaction and selects Get Help.
>
> **2.** System pre-fills the relevant order/transaction reference.
>
> **3.** Support agent reviews the customer-visible timeline and permitted provider/payment evidence.
>
> **4.** Agent responds, escalates or requests a finance/operations decision.
>
> **5.** Resolution is recorded; any approved refund or adjustment is created through the ledger, never by editing the balance.

## **7.5 Developer API purchase**

> **1.** Eligible customer creates an API key and stores it securely.
>
> **2.** Developer authenticates over HTTPS and requests the catalogue or balance.
>
> **3.** Developer submits a valid order request with an idempotency key where supported.
>
> **4.** API applies the same account, policy, catalogue and wallet checks as the website.
>
> **5.** Developer retrieves the central order status and receives documented errors when an action is unavailable.

# **08 Business rules and order lifecycle**

## **8.1 Wallet rules**

- The wallet is denominated in NGN for the initial release; currency changes require explicit product and accounting design.

- Available balance must be calculated from posted ledger entries and active reservations, not from an editable number alone.

- All amounts must be stored in integer minor units (kobo) to avoid floating-point rounding errors.

- Every ledger entry must have a unique reference, amount, direction, transaction type, status, timestamp and related payment/order where applicable.

- Posted financial records must not be deleted. Corrections use reversing or compensating entries.

- Top-up confirmation, order debit/reservation and refund posting must be idempotent.

- Payment fees, minimum/maximum funding amounts and withdrawal rules are configuration decisions, not hard-coded assumptions.

## **8.2 Recommended order states**

| **STATE**           | **MEANING**                                                     | **ALLOWED NEXT STATES (EXAMPLE)**                          |
|---------------------|-----------------------------------------------------------------|------------------------------------------------------------|
| Pending             | Order created but not yet accepted by provider.                 | Processing, Failed, Cancelled                              |
| Processing          | Provider has accepted or is working on the request.             | Completed, Partially completed, Failed, Cancelled, Expired |
| Completed           | The defined fulfilment condition has been met.                  | Closed (optional); no routine reversal                     |
| Partially completed | Some but not all measurable fulfilment has occurred.            | Completed, Refunded/Partially refunded, Closed             |
| Failed              | Fulfilment could not be completed.                              | Refund pending, Refunded, Closed                           |
| Cancelled           | Order was cancelled under an allowed rule.                      | Refund pending, Refunded, Closed                           |
| Expired             | A time-limited order reached its permitted end time.            | Refund pending, Refunded, Closed                           |
| Refund pending      | Refund eligibility is confirmed; ledger posting is in progress. | Refunded, Refund failed, Manual review                     |
| Refunded            | Eligible amount has been returned to the wallet.                | Closed                                                     |
| Manual review       | An exception requires staff review.                             | Processing, Refunded, Partially refunded, Rejected/Closed  |

## **8.3 Core financial and fulfilment rules**

- A payment success redirect is not proof of payment; only a verified server-side event or reconciled transfer may post a wallet credit.

- If provider submission fails after funds are reserved, the system must release the reservation or refund according to the transaction design.

- If the provider response is unknown, do not create a second provider order blindly. Query or reconcile the first attempt using an idempotency reference.

- An order must retain the catalogue price, fee, currency and policy version shown at confirmation time.

- A partial refund must be calculated from an agreed measurable unit and logged with the calculation basis.

- Any manual credit, debit or refund must include a reason and approver where the configured threshold requires it.

# **09 Data and records requirements**

The following conceptual entities should be represented in the application database. This is a logical model, not a final physical schema.

| **ENTITY**      | **KEY DATA**                                                                                          | **IMPORTANT RELATIONSHIPS**                                      |
|-----------------|-------------------------------------------------------------------------------------------------------|------------------------------------------------------------------|
| User            | User ID, email, name, status, verification state, created/updated timestamps.                         | Owns wallet, orders, transactions, support tickets and API keys. |
| Wallet          | Wallet ID, user ID, currency, status.                                                                 | Has ledger entries and active reservations.                      |
| Ledger entry    | Entry ID, wallet ID, type, direction, amount in kobo, status, reference, reason, timestamp.           | Links to payment, order, refund or approved adjustment.          |
| Payment         | Payment ID, provider, provider reference, amount, status, event ID, timestamps.                       | Creates at most one wallet credit for a successful top-up.       |
| Product/service | Product ID, category, provider mapping, name, input schema, price rule, active state, policy version. | Appears in catalogue and is referenced by orders.                |
| Provider        | Provider ID, legal/contract status, credentials reference, health, supported products.                | Receives authorised requests and emits fulfilment events.        |
| Order           | Order ID, customer, product, provider, price snapshot, status, timestamps, idempotency key.           | Links to provider events, ledger entries, refunds and support.   |
| Provider event  | Event ID, provider reference, event type, payload reference, received time, processed state.          | Updates order state; duplicate events are safely ignored.        |
| Refund          | Refund ID, order, amount, reason, policy basis, status, actor/approver.                               | Creates a compensating ledger entry.                             |
| API key         | Key ID, customer, prefix, hashed secret, scopes, created/expiry/revoked times.                        | Authorises API requests for one customer.                        |
| Support ticket  | Ticket ID, customer, related order/payment, category, status, assigned staff, messages.               | May trigger operational review or refund decision.               |
| Audit event     | Event ID, actor, action, target, reason, timestamp, metadata.                                         | Append-only record for sensitive staff/system activity.          |

> **DATA DESIGN RULE**
>
> Do not store a customer’s current balance as the only financial source of truth. Maintain the immutable ledger and derive the balance from posted entries and reservations. Keep provider secrets, payment credentials and API secrets out of application logs.

# **10 Integrations and technical approach**

## **10.1 Integration categories**

| **INTEGRATION**                   | **REQUIRED CAPABILITY**                                                                                       | **CONTROL**                                                                                             |
|-----------------------------------|---------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| Payment processor                 | Create payment session, verify payment, receive signed webhook, query payment status and reconcile transfers. | Server-side verification, idempotency, signature checks and reconciliation report.                      |
| SMS/number provider (if approved) | Catalogue/price lookup, availability, order request, status check and message event.                          | Contract and permitted-use review, provider health monitor, data minimisation and emergency switch-off. |
| Email provider (if approved)      | Provision authorised inbox/domain product, retrieve permitted messages and expire/revoke inbox access.        | Use owned or contractually authorised domains and clear message-retention controls.                     |
| Promotion provider (if approved)  | List authorised campaign products, create job, receive progress and delivery metrics.                         | No fake engagement or platform-policy evasion; validate destination and service permissions.            |
| Email/SMS notification service    | Send account, payment, order and support notifications.                                                       | Template controls, suppression, delivery tracking and no sensitive secrets in notifications.            |
| Monitoring/analytics              | Collect errors, performance, provider status, conversion and operational metrics.                             | Limit personal data; apply access control and retention policy.                                         |

## **10.2 Architectural requirements**

- Use a central backend API for business rules; the frontend must not be trusted to calculate final balances, prices or refunds.

- Separate payment, wallet, catalogue, order, provider, notification and support responsibilities into maintainable modules.

- Use a queue or background worker for provider polling, webhook processing, retries, expiry jobs and notifications.

- Use database transactions for wallet reservation/debit and order creation so they succeed or fail together.

- Use idempotency keys for payment events and order submission; design retries to be safe.

- Keep provider integration adapters separate so one supplier can be replaced without redesigning the customer workflow.

- Use HTTPS for all external traffic and signed webhooks where supported.

- Provide a sandbox/test environment that cannot move real customer funds or create live provider orders.

## **10.3 Technology selection**

The final technology stack should be selected during technical discovery based on the developer team’s skills, expected traffic, provider SDKs, maintainability, operating cost and security capability. The PDR does not mandate a particular frontend framework, backend language, database, hosting provider or payment processor.

# **11 Non-functional requirements**

| **AREA**            | **REQUIREMENT / TARGET**                                                                                                                                                                                                                    |
|---------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Availability        | Target 99.5% monthly availability for the initial production service, excluding announced maintenance and third-party provider outages; review target as usage grows.                                                                       |
| Performance         | Aim for common customer pages to become interactive within 3 seconds on a typical mobile connection; backend catalogue and account reads should generally respond within 1 second at the 95th percentile, excluding supplier response time. |
| Scalability         | Support horizontal scaling of stateless web/API components and asynchronous processing for provider traffic.                                                                                                                                |
| Reliability         | Use retries with backoff, dead-letter handling, alerting and reconciliation for provider/payment events.                                                                                                                                    |
| Security            | Use secure password hashing, MFA for staff, least privilege, encrypted transport, protected secrets and regular dependency updates.                                                                                                         |
| Privacy             | Collect minimum personal data; define purpose, retention, access and deletion rules for account, payment, inbox and message data.                                                                                                           |
| Accessibility       | Target WCAG 2.2 AA for key user journeys, including keyboard navigation, labels, contrast and error messaging.                                                                                                                              |
| Compatibility       | Support current major desktop and mobile browsers; responsive layout at common phone, tablet and desktop widths.                                                                                                                            |
| Observability       | Provide structured logs, metrics, traces, provider-health indicators and alert thresholds without exposing secrets.                                                                                                                         |
| Backup and recovery | Back up critical data, encrypt backups, test restoration and document recovery-point and recovery-time objectives before launch.                                                                                                            |
| Maintainability     | Use documented APIs, versioned migrations, automated tests, staging and release/rollback procedures.                                                                                                                                        |

# **12 Security, privacy and acceptable use**

## **12.1 Security baseline**

- Hash customer passwords using a modern password-hashing algorithm with appropriate parameters; never store plaintext passwords.

- Encrypt secrets and sensitive provider credentials at rest; restrict access to runtime services that need them.

- Use short-lived sessions, secure cookies, CSRF protection where relevant, input validation and output encoding.

- Apply rate limits and abuse monitoring to registration, login, wallet funding, order creation and API endpoints.

- Protect administrative routes with MFA, RBAC and audit logging.

- Use signed webhook verification and reject malformed, replayed or unauthorised events.

- Run dependency/security scans and penetration testing before public launch and after significant changes.

- Create an incident response process for account compromise, data exposure, fraudulent payments and provider breaches.

## **12.2 Privacy and data handling**

- Publish a privacy notice that explains data collected, purposes, lawful basis where applicable, recipients, retention and user rights.

- Collect only information needed to operate the account, process payments, fulfil approved services, prevent abuse and meet legal obligations.

- Apply a documented retention schedule to SMS content, email content, order metadata, payment references, support messages and audit logs.

- Restrict message and inbox access to the customer and specifically authorised staff; log privileged access.

- Assess relevant Nigerian data-protection obligations, including the Nigeria Data Protection Act 2023, with qualified counsel or a privacy professional before launch.

- Confirm whether provider processing or hosting involves cross-border data transfers and document the safeguards required.

## **12.3 Acceptable-use controls**

> **PROHIBITED PRODUCT PURPOSES**
>
> VerifyMe must not enable account takeover, fraud, impersonation, spam, deceptive account creation, evasion of third-party verification/anti-abuse controls, unauthorised mailbox access, fake engagement or other misuse. A product that cannot be safely constrained to permitted uses must remain disabled.

- Before onboarding a provider, record its identity, contract status, permitted purposes, data handling, service levels and escalation contact.

- Before enabling a product, document destination-platform rules and any restrictions on temporary numbers, disposable inboxes or automated engagement.

- Provide an abuse-reporting channel, investigation workflow and ability to suspend products/accounts quickly.

- Do not request third-party account passwords for social media promotion or other fulfilment.

- Provide clear refund and complaint procedures without promising outcomes outside VerifyMe’s control.

# **13 Analytics and success measures**

The product owner should review the following indicators weekly during beta and monthly after launch. Metrics must be defined consistently and segmented by category and provider where useful.

| **METRIC**                        | **DEFINITION / PURPOSE**                                                  | **INITIAL GUIDANCE**                                                       |
|-----------------------------------|---------------------------------------------------------------------------|----------------------------------------------------------------------------|
| Registration completion           | Verified accounts divided by registration starts.                         | Establish baseline during beta; investigate confusing steps.               |
| Wallet funding success            | Verified successful top-ups divided by initiated top-ups.                 | Track by payment method and failure reason.                                |
| Order success rate                | Orders completed under the product definition divided by accepted orders. | Set category/provider targets after pilot data.                            |
| Provider availability             | Time an enabled provider/service is available to accept valid orders.     | Alert on sustained drop or repeated errors.                                |
| Refund rate                       | Refunded/partially refunded orders as a share of accepted orders.         | Segment by provider and failure reason; high rates trigger review.         |
| Payment reconciliation exceptions | Payments with mismatched or unresolved status.                            | Target zero unexplained outstanding items after the reconciliation window. |
| Gross margin                      | Customer revenue less supplier cost and direct transaction costs.         | Calculate by product and provider; do not rely on gross sales alone.       |
| Support response time             | Time from ticket creation to first human response.                        | Define service hours and target after staffing plan.                       |
| Repeat purchase rate              | Customers with more than one paid order in the period.                    | Monitor by category and cohort.                                            |
| Abuse and dispute rate            | Confirmed policy violations, fraud alerts and payment disputes.           | Target low incidence and rapid containment; investigate trends.            |

# **14 Acceptance criteria and launch gates**

## **14.1 Core acceptance criteria**

- A customer can register, verify email, sign in, recover access and view their own dashboard.

- A customer can initiate a wallet top-up and the wallet is credited only after server-side payment verification.

- Repeated payment callbacks do not create duplicate wallet credits.

- A customer can see each transaction with correct direction, amount, date, status and reference.

- An order cannot be accepted when the customer lacks funds, the account is restricted or the service is disabled/unavailable.

- Every accepted order has a central record, price snapshot, provider reference where applicable and status history.

- Provider failure, timeout and duplicate event scenarios do not create duplicate purchases or unreconciled charges.

- Eligible refunds create ledger entries linked to the original order and produce a customer notification.

- Admin access is role-limited, sensitive actions are audited and high-risk adjustments follow approval rules.

- API keys can be revoked and API calls cannot bypass website business rules.

- All enabled products have confirmed provider authorisation, customer-facing terms, acceptable-use rules and refund logic.

- Privacy notice, terms, refund policy and incident/support processes are approved before production launch.

## **14.2 Mandatory test scenarios**

| **TEST**                                      | **EXPECTED RESULT**                                                                              |
|-----------------------------------------------|--------------------------------------------------------------------------------------------------|
| Payment success webhook delivered twice       | One wallet credit; duplicate event is logged/ignored.                                            |
| Customer double-clicks purchase               | One order is created or the duplicate is safely rejected using an idempotency key.               |
| Two simultaneous purchases exceed the balance | Only affordable orders are accepted; wallet never becomes unintentionally negative.              |
| Provider times out after accepting an order   | System reconciles using provider reference before retrying; no blind duplicate order.            |
| Provider marks order failed                   | Status updates and policy-driven refund is posted once.                                          |
| Admin attempts unapproved adjustment          | Action is blocked or sent for required approval; audit event is created.                         |
| Customer requests another customer’s order    | Access is denied without disclosing private data.                                                |
| Product is disabled while catalogue is open   | Checkout revalidates status and prevents a new order.                                            |
| API key revoked                               | Subsequent requests using the key are rejected.                                                  |
| Provider service health degrades              | Alert is raised and configured circuit-breaker/disable behaviour prevents further unsafe orders. |

## **14.3 Production launch gates**

- Product owner signs off the feature scope, catalogue and customer journeys.

- Provider contracts, permissions and service rules are documented for every enabled category.

- Payment and wallet reconciliation passes end-to-end and duplicate-event tests.

- Refund, cancellation, expiry and support workflows pass QA.

- Security, privacy and legal reviews are completed for the launch scope.

- Admin roles, monitoring, alerting, backups, restore tests and incident procedures are in place.

- Customer-facing policies and support contacts are published and accurate.

- Beta users complete usability testing on mobile and desktop; critical defects are resolved.

# **15 Delivery roadmap and dependencies**

| **PHASE**                        | **DELIVERABLES**                                                                                                                                  | **EXIT CONDITION**                                                           |
|----------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------|
| 0\. Discovery and validation     | Confirm target customers, initial product scope, provider permissions, payment options, operating model, legal constraints and pricing economics. | Approved scope, provider shortlist, risk register and signed-off wireframes. |
| 1\. UX and public shell          | Brand system, responsive homepage, public pages, authentication screens and clickable prototype in Google Stitch.                                 | Core customer journeys reviewed and design system approved.                  |
| 2\. Account and core backend     | User accounts, permissions, dashboard shell, database foundation, audit logging and environment setup.                                            | Customer can register, sign in and safely view own account.                  |
| 3\. Wallet and payments          | Ledger, payment initiation, server-side verification, reconciliation, receipts and transaction history.                                           | Financial test suite passes; duplicate credit/debit tests pass.              |
| 4\. Catalogue and order engine   | Service catalogue, pricing snapshots, order state machine, customer order history and notifications.                                              | End-to-end order flow works with a sandbox provider.                         |
| 5\. Approved provider pilot      | One carefully vetted provider/product integration, status sync, timeout handling and provider dashboard.                                          | Pilot service meets agreed fulfilment and compliance thresholds.             |
| 6\. Refunds and admin operations | Refund engine, staff console, RBAC, support tools, provider controls and reports.                                                                 | Operations can manage routine failures without manual database edits.        |
| 7\. API and hardening            | API keys, documentation, rate limits, load/security tests, backup/restore and launch runbooks.                                                    | API parity and launch gates pass.                                            |
| 8\. Controlled launch            | Limited beta, daily reconciliation, support monitoring, phased service enablement and feedback loop.                                              | Product owner approves scale-up based on actual performance.                 |

## **15.1 Recommended MVP**

The recommended MVP is not “all services on day one.” It is the smallest complete and safe product that proves the commercial and technical model: responsive website, verified customer accounts, one wallet, one payment method, central order management, one authorised low-risk provider integration, automatic status updates, ledger-based refunds, basic admin operations and customer support. Additional categories should be enabled only after their specific provider and compliance checks pass.

## **15.2 Key dependencies**

- Provider contracts and sandbox access for every product that will launch.

- Payment provider account, settlement/reconciliation access and webhook documentation.

- Business registration, tax/accounting setup and legal advice relevant to the operating model.

- Privacy and security review, including retention and cross-border processing questions.

- Approved brand assets, pricing model, support process and service-level commitments.

- Technical team capacity for frontend, backend, QA, operations and security.

# **16 Risks, assumptions and open decisions**

| **RISK / DECISION**                 | **WHY IT MATTERS**                                                                                    | **RECOMMENDED ACTION**                                                                       |
|-------------------------------------|-------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| Provider permission not confirmed   | A visible catalogue item may not be legal or permitted to resell.                                     | Require written authorisation and documented use restrictions before activation.             |
| Third-party platform restrictions   | Temporary numbers, disposable inboxes or artificial engagement may breach destination-platform rules. | Keep affected products disabled unless a qualified review confirms permitted scope.          |
| Payment fraud and chargebacks       | Wallet credits can create direct financial loss.                                                      | Use server-side verification, fraud checks, reconciliation and risk-based limits.            |
| Wallet accounting error             | Duplicate or missing credits/debits undermine customer trust and financial reporting.                 | Use immutable ledger entries, idempotency, atomic transactions and daily reconciliation.     |
| Provider outages or stale inventory | Customers may pay for services that cannot be fulfilled.                                              | Use health checks, availability timestamps, circuit breakers and immediate disable controls. |
| Message/inbox privacy incident      | SMS or email content may contain personal or sensitive information.                                   | Minimise collection, restrict access, encrypt data and enforce retention/deletion.           |
| Manual admin abuse                  | Privileged users could alter financial or product records.                                            | RBAC, MFA, immutable audit events and dual approval for high-risk operations.                |
| Insufficient unit economics         | Supplier cost, payment fees, refunds and support may exceed customer revenue.                         | Model contribution margin by product/provider before launch and review weekly.               |
| Scope expansion                     | Building every category and API feature before validating the core may delay launch.                  | Release a small authorised MVP and expand using measured demand and reliability.             |

## **16.1 Decisions required from the product owner**

- Which customer segment is the first target: individual consumers, small businesses, developers or a combination?

- Which single product category is legally and operationally ready for the first pilot?

- Which providers have been identified, and what written permissions or contracts exist?

- Which payment methods will be supported at launch, and what are their settlement and chargeback terms?

- Will VerifyMe support only NGN initially, and what funding limits/fees should apply?

- Will wallet funds be non-withdrawable for the first release? What customer disclosure and legal treatment apply?

- What is the exact refund deadline and eligibility rule for each enabled product?

- What support hours and response targets can the business realistically meet?

- What hosting/data-residency requirements and retention periods apply?

- What API capabilities are necessary for the first customer cohort?

# **A Appendix A. Glossary and reference basis**

| **TERM**            | **MEANING**                                                                                                    |
|---------------------|----------------------------------------------------------------------------------------------------------------|
| PDR / PRD           | Product Requirements Document: the agreed definition of product scope, behaviour and acceptance.               |
| Wallet ledger       | A sequence of auditable financial entries used to determine a customer’s available balance.                    |
| Idempotency         | A mechanism that ensures repeating the same request/event does not repeat its financial or operational effect. |
| Provider            | An external organisation or approved internal service that supplies product inventory or fulfils an order.     |
| Webhook             | A server-to-server event notification sent when a payment or provider event occurs.                            |
| RBAC                | Role-based access control; permissions are assigned according to a user’s role.                                |
| Order state machine | The defined set of order statuses and valid transitions between them.                                          |
| MVP                 | Minimum Viable Product: the smallest complete release that can be safely tested with real users.               |
| NGN                 | Nigerian naira; the assumed initial wallet and display currency.                                               |
| Kobo                | One hundredth of a naira; recommended integer unit for storing NGN monetary amounts.                           |

## **Reference basis and limitations**

This PDR was prepared from the VerifyMe platform analysis and replication blueprint created in this conversation. That blueprint summarised publicly accessible information associated with the benchmark website, including its public product categories, shared-wallet model, developer API documentation and policy pages. The review did not include source-code access, authenticated customer-area inspection, private admin access, supplier contracts, payment-provider credentials or independent verification of supplier inventory.

*The document therefore distinguishes between (a) reference-platform patterns that informed the product concept, (b) requirements proposed for VerifyMe, and (c) features that must remain conditional until legal, provider and platform-policy approval is obtained. No statement in this PDR should be treated as confirmation that VerifyMe already has any provider relationship, licence, integration or production capability.*

## **Approval record**

| **ROLE**                 | **NAME** | **SIGN-OFF / DATE** |
|--------------------------|----------|---------------------|
| Product owner            |          |                     |
| Technical lead           |          |                     |
| Operations / finance     |          |                     |
| Privacy / legal reviewer |          |                     |
