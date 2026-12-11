# EDDAT MAHZAM MVP Financial Specification

**Status:** Approved baseline design  
**Scope:** Financial and settlement behavior for MVP. This document does not authorize implementation, live payment processing, or changes to unresolved business policies.

## 1. Currency and calculation rules

- Platform currency is ILS. Store monetary amounts as integer agorot; `100 agorot = 1 ILS`.
- Apply one server/database round-half-up rule to commission calculations.
- Never accept client-calculated totals as authoritative.
- Keep rental and delivery amounts in separate fields, payment components, commission assessments, and ledger accounts.
- Preserve immutable price, fee, commission, payment, and settlement snapshots. Corrections use new adjustment or reversal records; never rewrite posted financial history.

## 2. Approved rental rules

- Daily rental only in MVP.
- Store `start_date` and `end_date` as SQL `date` values interpreted in `Asia/Hebron`.
- Both dates are billable: `rental_days = end_date - start_date + 1`.
- Every selected calendar day is charged as a full day.
- Return deadline is 8:00 PM on the final rental date in `Asia/Hebron`; actual event times are `timestamptz`.
- Save the tool's daily-price snapshot and calculated rental amount on every booking. Later listing-price changes do not affect existing bookings.

## 3. Approved rates and formulas

- Rental commission: 10% of rental amount only.
- Delivery commission: 10% of delivery fee only.
- Owner's rental proceeds: 90% of rental amount.
- Delivery provider's proceeds: 90% of delivery fee.
- Rental commission is never calculated on delivery fees, and delivery commission is never calculated on rental amounts.

```text
rental_amount = daily_price_snapshot × rental_days
rental_commission = round_half_up(rental_amount × 10%)
owner_net = rental_amount - rental_commission

delivery_commission = round_half_up(delivery_fee × 10%)
delivery_provider_net = delivery_fee - delivery_commission

renter_total = rental_amount + delivery_fee
```

Example: for a 100 ILS rental and 30 ILS delivery fee, renter total is 130 ILS; owner net is 90 ILS; delivery provider net is 27 ILS; platform rental commission is 10 ILS; platform delivery commission is 3 ILS; platform commissions total 13 ILS.

## 4. Delivery pricing and assignment

- Motorcycle and small-car delivery with return within the same city is 30 ILS for the complete delivery-and-return service.
- Administration determines large-vehicle pricing according to the tool and its transportation requirements.
- Delivery fees are configurable and separate from rental amount and rental commission.
- The same delivery provider handles outbound delivery and return by default.
- A tool owner must never be the delivery provider for their own tool in the same booking. Enforce this at the trusted server/database assignment boundary.
- If delivery uses different providers for outbound and return, the delivery-fee allocation between them remains an unresolved policy.

## 5. Approved cash collection methods

### Personal pickup

- The renter pays the owner directly in cash.
- Record the owner's reported/acknowledged cash receipt as an external collection event; the platform does not treat the gross renter payment as platform-held cash.
- Record the 10% rental commission as an amount receivable from the owner. The owner's economic net is 90% after that commission is settled.
- Delivery fee and delivery commission are zero when no delivery service is selected.

### Delivery

- The renter pays the delivery provider the rental amount plus the separately quoted delivery fee in cash.
- Record the rental and delivery components separately.
- The delivery provider owes the platform both 10% commissions: 10% of rental amount and 10% of delivery fee.
- The provider transfers the owner's 90% rental proceeds after the rental is completed and the tool is returned, subject to the applicable dispute policy.
- The provider's 90% delivery proceeds become payable after the provider completes assigned delivery and return responsibilities.
- The provider remits both commissions to the platform periodically. Settlement cadence and due dates are unresolved and must be configurable once approved.
- Cash is not restricted to bookings with a delivery provider: personal-pickup cash remains a separate owner-collected method.

## 6. Visa / online-card policy

- The card architecture is provider-independent. No gateway, split-payment feature, marketplace payout feature, or Palestinian merchant eligibility is assumed.
- Keep live Visa payments disabled until a suitable provider and the required legal/contractual settlement arrangement are confirmed.
- The target allocation is 90% rental proceeds to the owner, 90% delivery proceeds to the provider, and the two separate 10% platform commissions.
- Direct split settlement may be used only if supported and approved. A gross platform charge followed by separate payouts is an option only if the provider agreement and legal structure permit it. If neither arrangement is approved, Visa remains disabled.
- The platform initially absorbs payment processor fees as a separate operating expense, subject to provider-contract feasibility. Processor fees do not change either commission basis.

## 7. Ledger and recordkeeping principles

Recommended financial records:

- `commission_assessments`: immutable, separate `rental` and `delivery` commission records with basis, rate, amount, currency, source, liable party, and status.
- `cash_collections`: collector, payer, booking, component amounts, time, acknowledgment/evidence, and dispute status.
- `payments`, `payment_components`, `payment_events`, and `payment_transactions`: payment state, separate rental/delivery allocation, provider references, idempotent webhook history, captures, refunds, and reversals.
- `financial_accounts`, `ledger_transactions`, and `ledger_entries`: immutable double-entry journal. Owner payables, provider payables, cash-held/clearing, owner/provider commission receivables, the two platform commission revenues, processor clearing, and processor-fee expense are distinct accounts.
- `settlements` and `settlement_items`: owner transfers, provider earnings settlements, owner commission remittances, provider commission remittances, payout references, and reconciliation status.
- `refund_adjustments` or linked reversal transactions: new immutable entries referencing original payments, commission assessments, and journal entries.

Owner/provider balances are derived from ledger postings, not editable balance columns. A trusted posting operation validates that each journal balances by currency before commit. Every settlement must link to the obligations it clears.

Personal-pickup example, 100 ILS: record the gross cash receipt as an owner-collected external event; post a 10 ILS owner commission receivable and 10 ILS rental commission revenue. When the owner remits it, debit platform cash/bank and credit the owner commission receivable. Do not record the 100 ILS as platform cash.

Delivery-cash example, 130 ILS: record collection and allocations of 100 ILS rental and 30 ILS delivery; track 90 ILS owner payable, 27 ILS provider payable, and 13 ILS total commissions due to the platform. Clear each amount only when its corresponding owner transfer, provider earnings milestone, or platform commission remittance is recorded.

Visa example, 130 ILS: record provider clearing for the gross amount, then separate 90 ILS owner payable, 27 ILS provider payable, 10 ILS rental commission, and 3 ILS delivery commission. If a provider-native split is used, mirror and reconcile its records against this internal ledger.

## 8. Security and duplicate protection

- Calculate all financial values on the server/database.
- Do not allow clients to directly edit financial statuses, commission assessments, ledger entries, or settlements.
- Apply RLS to financial reads by renter, owner, delivery provider, and authorized administrators.
- Verify payment-provider webhook signatures and match event, booking, amount, currency, and provider reference before posting.
- Use unique provider event IDs, transaction references, and idempotency keys. Retries must not duplicate bookings, commissions, captures, reversals, or payouts.
- Post assessment, journal, and settlement changes atomically. Make ledger rows append-only.
- Reconcile cash using collection acknowledgments and settlement references; reconcile online payment and payout records against provider events/reports.

## 9. Policies intentionally left unresolved

Do not infer or implement these until approved:

- Refund, cancellation, chargeback, and dispute allocation, including when either commission is reversed.
- Dispute window and release timing beyond the approved owner/provider payout milestones.
- Cash commission settlement cadence, due dates, and handling of overdue balances.
- Reassignment/fee allocation if the default delivery provider cannot perform both outbound and return legs.
- Large-vehicle fee schedule and vehicle classification details.
- Visa provider eligibility, contracting, settlement capability, and feasibility of platform absorption of processor fees.

## 10. Implementation gate

This is a design baseline only. It does not authorize implementation or live money movement. Before enabling Visa, confirm provider eligibility and the approved legal/contractual arrangement. Before implementing any unresolved financial behavior, obtain the corresponding product approval.
