# KALO ONLINE EXPERTS

A standalone Tanzania-focused online services marketplace branded as KALO ONLINE EXPERTS. Currency: TZS.

## Current foundation

- Responsive public homepage
- Service catalogue with search and category filters
- Initial ten service categories
- Basic brand, metadata and responsive styling

## Planned build stages

1. Customer authentication, profiles and customer dashboard
2. Service detail pages, order creation and secure document uploads
3. Payment integration (automated mobile money gateway plus admin-verified manual payments)
4. Admin dashboard for services, prices, orders, customers, staff and assignments
5. Restricted staff dashboard for assigned work and deliverable uploads
6. Notifications, reviews, expenses and business reporting
7. Security review, testing and deployment

## Technology

- Next.js App Router and React
- TypeScript
- Planned database: MySQL
- Planned hosting: Railway
- Planned source control: GitHub

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Server configuration for expert account deletion

Set `SUPABASE_SERVICE_ROLE_KEY` as a server-side environment variable in the deployment host. Use the service-role key from the Supabase project settings; never expose it with a `NEXT_PUBLIC_` prefix or place it in client-side code. The expert delete endpoint requires a signed-in expert session, verifies the expert role, and requires explicit confirmation before deleting the signed-in user's account. If this variable is not configured, account deletion stays disabled and the dashboard displays a setup message.

## Important service boundaries

Government-related services are assistance and guidance only. Customers must use official government channels and receive official documents directly from the relevant authorities. The marketplace must not claim to issue government certificates, NIDA numbers, TIN certificates or government accounts.
