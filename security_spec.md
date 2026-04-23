# Security Specification: Cafe Scratch & Win

## Data Invariants
1. A customer document ID MUST be their normalized phone number.
2. `scratchCount` must increment on every scratch.
3. `lastScratchAt` must be updated to `request.time`.
4. Customers can only be created/updated if 24 hours have passed since `lastScratchAt`.
5. Offers can only be modified by an authorized admin.
6. A customer cannot modify their own `scratchCount` or `lastScratchAt` arbitrarily without valid registration context (handled via server-timestamp checks).

## The Dirty Dozen Payloads (Rejection Targets)
1. **Identity Spoofing**: Attempt to create a customer doc for someone else's phone number.
2. **Infinite Scratches**: Attempt to update `lastScratchAt` to a past date to bypass the 24h check.
3. **Ghost Fields**: Adding `isAdmin: true` to a customer profile.
4. **Offer Manipulation**: Unauthenticated user trying to set `isActive: false` on an offer.
5. **Zero Weight Hijack**: Overwriting an offer's probability to 1.0 (1000%) as a non-admin.
6. **Bypass Cooldown**: Updating `lastScratchAt` without increasing `scratchCount`.
7. **Phone Hijack**: Changing the `phoneNumber` field inside a document where ID doesn't match.
8. **Invalid Data Type**: Sending a string for `scratchCount`.
9. **Massive ID Poisoning**: Trying to create a document with a 2MB string as ID.
10. **Timestamp Fraud**: Sending a client-side timestamp instead of `request.time`.
11. **PII Leak**: Unauthenticated user listing all customer phone numbers.
12. **Admin Spoof**: Authenticated user trying to access `/offers` write operations.

## Test Runner Logic
The `firestore.rules` will be validated against these scenarios.
