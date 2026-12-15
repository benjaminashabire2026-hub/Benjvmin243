-- BENJVMIN243 platform administration schema
-- Apply this file in Supabase Dashboard > SQL Editor after reviewing it.
-- Safe, additive schema. No user, order, or payment records are seeded.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.is_platform_admin()
returns boolean language sql stable security invoker set search_path = ''
as $$ select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') in ('owner','admin'), false); $$;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, avatar_url text, phone text, bio text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.platform_projects (
 id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
 description text, category text not null default 'general',
 visibility text not null default 'private' check (visibility in ('public','private','members')),
 repository_url text, deployment_url text, status text not null default 'planned',
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.courses (
 id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique,
 description text, status text not null default 'draft' check(status in ('draft','published','archived')),
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.course_enrolments (
 id uuid primary key default gen_random_uuid(), course_id uuid not null references public.courses(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'active' check(status in ('active','completed','suspended','cancelled')),
 enrolled_at timestamptz not null default now(), unique(course_id,user_id)
);
create table if not exists public.learning_resources (
 id uuid primary key default gen_random_uuid(), course_id uuid references public.courses(id) on delete cascade,
 title text not null, resource_type text not null default 'link', resource_url text, body text,
 position integer not null default 0, published boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.quizzes (
 id uuid primary key default gen_random_uuid(), course_id uuid references public.courses(id) on delete set null,
 title text not null, duration_seconds integer not null default 1800 check(duration_seconds > 0),
 question_data jsonb not null default '[]'::jsonb, published boolean not null default false,
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.quiz_attempts (
 id uuid primary key default gen_random_uuid(), quiz_id uuid not null references public.quizzes(id) on delete cascade,
 user_id uuid references auth.users(id) on delete set null, participant_name text not null,
 answers jsonb not null default '{}'::jsonb, score numeric, submitted_at timestamptz not null default now()
);
create table if not exists public.community_groups (
 id uuid primary key default gen_random_uuid(), name text not null, description text,
 visibility text not null default 'private' check(visibility in ('public','private')),
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.group_members (
 group_id uuid not null references public.community_groups(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null default 'member' check(role in ('member','moderator')),
 joined_at timestamptz not null default now(), primary key(group_id,user_id)
);
create table if not exists public.messages (
 id uuid primary key default gen_random_uuid(), group_id uuid references public.community_groups(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(body) between 1 and 10000), created_at timestamptz not null default now()
);
create table if not exists public.announcements (
 id uuid primary key default gen_random_uuid(), title text not null, body text not null,
 published boolean not null default false, created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
create table if not exists public.marketplace_products (
 id uuid primary key default gen_random_uuid(), name text not null, description text,
 price_minor bigint not null default 0 check(price_minor >= 0), currency char(3) not null default 'UGX',
 active boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete restrict,
 product_id uuid references public.marketplace_products(id) on delete set null,
 amount_minor bigint not null check(amount_minor >= 0), currency char(3) not null default 'UGX',
 status text not null default 'pending' check(status in ('pending','paid','failed','refunded','cancelled')),
 payment_reference text, created_at timestamptz not null default now()
);
create table if not exists public.payment_verifications (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
 reviewer_id uuid references auth.users(id) on delete set null, evidence_reference text,
 decision text not null check(decision in ('approved','rejected','needs_review')), notes text,
 reviewed_at timestamptz not null default now()
);
create table if not exists public.entitlements (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 product_id uuid references public.marketplace_products(id) on delete cascade,
 source_order_id uuid references public.orders(id) on delete set null,
 status text not null default 'active' check(status in ('active','revoked','expired')),
 granted_at timestamptz not null default now(), unique(user_id,product_id,source_order_id)
);
create table if not exists public.research_projects (
 id uuid primary key default gen_random_uuid(), title text not null, discipline text not null default 'general',
 research_question text, status text not null default 'active',
 owner_id uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.experiments (
 id uuid primary key default gen_random_uuid(), project_id uuid references public.research_projects(id) on delete cascade,
 owner_id uuid references auth.users(id) on delete set null, title text not null,
 protocol jsonb not null default '{}'::jsonb, observations jsonb not null default '{}'::jsonb,
 results jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.approval_requests (
 id uuid primary key default gen_random_uuid(), requested_by uuid references auth.users(id) on delete set null,
 action_type text not null, target_type text, target_id text, request_payload jsonb not null default '{}'::jsonb,
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 reviewed_by uuid references auth.users(id) on delete set null, review_note text, created_at timestamptz not null default now(),
 reviewed_at timestamptz
);
create table if not exists public.audit_logs (
 id bigint generated always as identity primary key, actor_id uuid references auth.users(id) on delete set null,
 action text not null, resource_type text not null, resource_id text, metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table if not exists public.platform_settings (
 key text primary key, value jsonb not null default '{}'::jsonb,
 updated_by uuid references auth.users(id) on delete set null, updated_at timestamptz not null default now()
);


-- Additional modules from the BENJVMIN243 product portfolio
create table if not exists public.scholarship_opportunities (
 id uuid primary key default gen_random_uuid(), title text not null, institution text, country text,
 programme text, funding_coverage text, official_url text, deadline date, eligibility_notes text,
 status text not null default 'researching', created_at timestamptz not null default now()
);
create table if not exists public.scholarship_applications (
 id uuid primary key default gen_random_uuid(), opportunity_id uuid references public.scholarship_opportunities(id) on delete set null,
 user_id uuid not null references auth.users(id) on delete cascade, status text not null default 'planning',
 deadline date, document_checklist jsonb not null default '[]'::jsonb, notes text,
 created_at timestamptz not null default now()
);
create table if not exists public.events (
 id uuid primary key default gen_random_uuid(), title text not null, description text,
 starts_at timestamptz, ends_at timestamptz, venue text, status text not null default 'draft',
 created_at timestamptz not null default now()
);
create table if not exists public.bookings (
 id uuid primary key default gen_random_uuid(), event_id uuid references public.events(id) on delete set null,
 customer_id uuid references auth.users(id) on delete set null, service_type text not null,
 package_name text, quoted_amount_minor bigint check(quoted_amount_minor >= 0),
 currency char(3) not null default 'UGX', status text not null default 'enquiry',
 notes text, created_at timestamptz not null default now()
);
create table if not exists public.content_assets (
 id uuid primary key default gen_random_uuid(), title text not null, asset_type text not null,
 category text, storage_path text, public_url text, status text not null default 'draft',
 metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table if not exists public.ai_tutor_sessions (
 id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null,
 channel text not null default 'web', subject text, status text not null default 'open',
 consent jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table if not exists public.mobile_releases (
 id uuid primary key default gen_random_uuid(), app_name text not null, version text not null,
 build_number integer, platform text not null default 'android', channel text not null default 'beta',
 download_url text, release_notes text, status text not null default 'draft',
 created_at timestamptz not null default now()
);
create table if not exists public.platform_integrations (
 id uuid primary key default gen_random_uuid(), provider text not null, capability text not null,
 status text not null default 'not_connected', public_metadata jsonb not null default '{}'::jsonb,
 checked_at timestamptz, created_at timestamptz not null default now(), unique(provider,capability)
);

do $ declare t text; begin
 foreach t in array array['profiles','platform_projects','courses','course_enrolments','learning_resources','quizzes','quiz_attempts','community_groups','group_members','messages','announcements','marketplace_products','orders','payment_verifications','entitlements','research_projects','experiments','approval_requests','audit_logs','platform_settings','scholarship_opportunities','scholarship_applications','events','bookings','content_assets','ai_tutor_sessions','mobile_releases','platform_integrations'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, authenticated',t);
  execute format('grant select, insert, update, delete on public.%I to authenticated',t);
  execute format('create policy %I on public.%I for all to authenticated using (private.is_platform_admin()) with check (private.is_platform_admin())',t||'_admin_all',t);
 end loop;
end $$;

create policy profiles_read_own on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profiles_insert_own on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy projects_read_public on public.platform_projects for select to anon,authenticated using(visibility='public');
create policy courses_read_published on public.courses for select to anon,authenticated using(status='published');
create policy resources_read_published on public.learning_resources for select to anon,authenticated using(published=true);
create policy quizzes_read_published on public.quizzes for select to anon,authenticated using(published=true);
create policy announcements_read_published on public.announcements for select to anon,authenticated using(published=true);
create policy enrolments_read_own on public.course_enrolments for select to authenticated using(user_id=(select auth.uid()));
create policy attempts_read_own on public.quiz_attempts for select to authenticated using(user_id=(select auth.uid()));
create policy groups_read_public on public.community_groups for select to authenticated using(visibility='public');
create policy group_members_read_own on public.group_members for select to authenticated using(user_id=(select auth.uid()));
create policy messages_read_group_member on public.messages for select to authenticated using(exists(select 1 from public.group_members gm where gm.group_id=messages.group_id and gm.user_id=(select auth.uid())));
create policy orders_read_own on public.orders for select to authenticated using(user_id=(select auth.uid()));
create policy entitlements_read_own on public.entitlements for select to authenticated using(user_id=(select auth.uid()));
create policy research_read_own on public.research_projects for select to authenticated using(owner_id=(select auth.uid()));
create policy experiments_read_own on public.experiments for select to authenticated using(owner_id=(select auth.uid()));

grant usage on schema public to anon,authenticated;
grant select on public.platform_projects,public.courses,public.learning_resources,public.quizzes,public.announcements to anon,authenticated;
grant select on public.profiles,public.course_enrolments,public.quiz_attempts,public.community_groups,public.group_members,public.messages,public.orders,public.entitlements,public.research_projects,public.experiments to authenticated;

create policy scholarship_applications_read_own on public.scholarship_applications for select to authenticated using(user_id=(select auth.uid()));
create policy events_read_published on public.events for select to anon,authenticated using(status='published');
