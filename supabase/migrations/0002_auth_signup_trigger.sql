-- Creates a profile (and, for business sign-ups, a PENDING business) whenever a new auth user is created.
-- Runs server-side, so it also works when email confirmation is enabled (no session yet).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  new_business_id uuid;
  biz_name text := nullif(trim(meta->>'business_name'), '');
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(nullif(trim(meta->>'full_name'), ''), split_part(new.email, '@', 1)), nullif(meta->>'phone', ''))
  on conflict (id) do nothing;

  if biz_name is not null then
    insert into public.businesses (owner_id, name, slug, phone, email, category, address_text, status)
    values (new.id, biz_name,
            regexp_replace(lower(biz_name), '[^a-z0-9]+', '-', 'g') || '-' || substr(gen_random_uuid()::text, 1, 6),
            coalesce(nullif(meta->>'phone', ''), 'unknown'), new.email,
            nullif(meta->>'category', ''), nullif(meta->>'location', ''), 'pending')
    returning id into new_business_id;

    insert into public.business_members (business_id, user_id, member_role)
    values (new_business_id, new.id, 'owner');
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
