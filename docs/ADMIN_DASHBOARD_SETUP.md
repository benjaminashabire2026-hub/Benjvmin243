# BENJVMIN243 administrator database setup

The administrator dashboard now uses Supabase Auth and checks the trusted `app_metadata.role` claim. The browser contains only the Supabase publishable key; never place a service-role/secret key in frontend code.

## 1. Apply the platform schema

1. Open the Supabase project dashboard: https://supabase.com/dashboard/project/hwslyepdwhtgqdbvkzbo
2. Open **SQL Editor**.
3. Open `supabase/schema/benjvmin243_admin_platform.sql` in this repository.
4. Review the additive schema and execute it once.
5. Confirm the tables exist under Database → Tables and that RLS is enabled.

The connected Supabase MCP database tools repeatedly timed out during this implementation, so this SQL has been committed but has **not** been applied or verified against the live database yet.

## 2. Create or identify the owner account

Create your owner account using Supabase Auth (email/password) if it does not already exist. Then, in the Supabase SQL Editor, run the following after replacing the email with the exact email of your own Auth account:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"owner"}'::jsonb
where lower(email) = lower('YOUR_AUTH_EMAIL');
```

Check that exactly one account was updated. Do not use `user_metadata` for authorization: users can edit it themselves. Sign out and sign back in after assigning the role so the access token contains the new app_metadata claim.

To grant a trusted administrator later, use the same statement with `{"role":"admin"}` and the selected user's exact email. Do not grant the owner role to other accounts.

## 3. Open the administrator dashboard

After the branch is merged and the frontend is deployed, open:

`https://ecocausal-research-intelligence.vercel.app/admin.html`

Sign in with the owner account. The dashboard will deny access to accounts without `app_metadata.role = owner` or `admin`.

## 4. Current implementation boundary

- Supabase Auth sign-in and trusted role check are implemented in the dashboard.
- The dashboard reads counts and records from the new schema once it is installed.
- Database schema installation is pending because the Supabase database connection timed out through the available management interface.
- User lifecycle operations (invite, suspend, delete), payment verification/entitlement mutation, course authoring, message moderation, audit event writing and approval execution are **not yet enabled**. These must be implemented in protected server-side functions, not by giving the browser a service-role key.
- Do not treat this beta as a complete production administrator console until the database schema, RLS policies, edge-function authorization, audit trail and operational tests are verified.

## 5. Important safety rules

- Never put Supabase service-role or secret keys in browser code, GitHub, or a public repository.
- Never allow a client to set its own role.
- Keep payment verification manual until a trusted payment provider/webhook is integrated and tested.
- Keep production deploys, spending and destructive account changes behind explicit owner approval.
