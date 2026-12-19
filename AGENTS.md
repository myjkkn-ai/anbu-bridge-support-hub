# Project architecture rules

- Keep sign-in and create-account paths as routes backed by the shared `Login` page, so account behavior stays consistent.
- Route cash-donation calls through the shared UPI payment section, while keeping in-kind need fulfillment as pledges, so financial and goods donations remain distinct.
- Keep UPI recipient details and payment URI construction in `src/lib/upi.ts`, so QR codes and payment actions always use the same verified recipient.
- Store donor photos only in the private `donor-documents` bucket under user-specific folders, so images remain available only to the donor and administrators.
- Create administrator submission alerts through database triggers in `admin_notifications`, so every supported form source is recorded consistently.
- Keep AI chat threads and their messages scoped to the authenticated owner, so each account can access only its own conversation history.- Keep the six support modules on the shared facility-content and facility-requests data model, so published information and private request tracking stay consistent across Books, Clothes, Medical Aid, Toys, Food Items, and Financial Aid.
- Use Razorpay for official verified donation payments once its workspace connector is enabled, so UPI and bank-payment status comes from the authorised provider.
- Require an administrator-approved delivery partner account before a person can accept or update a courier delivery, so assignment and status changes stay authorised.
- Keep user-editable account details in owner-only profiles while roles remain in `user_roles`, so profile updates cannot grant elevated access.
- Require a verified email account on every app route except sign-in, account creation, and password reset, while preserving the requested internal path through sign-in so shared links do not expose app content before authentication.
- Require both the protected administrator role and a server-verified panel password before rendering administrator routes, so a shared password alone cannot grant access.
- Record verified sign-ins through the server and expose the resulting activity only to administrators, so login identities never appear to regular users.
- Route administrator portal reads and changes through the server-side admin service with a verified role check and append-only audit record, so private management data and actions never depend on browser-only permissions.
