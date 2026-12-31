create extension if not exists pgcrypto with schema extensions;

create table if not exists public.shared_greetings (
  id uuid primary key default gen_random_uuid(),
  share_code text not null unique,
  sender_name text not null check (char_length(sender_name) between 1 and 60),
  recipient_name text not null check (char_length(recipient_name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 500),
  signature text not null default '' check (char_length(signature) <= 60),
  theme text not null check (theme in ('midnight-purple','golden-celebration','elegant-midnight','cosmic-dreams')),
  created_at timestamptz not null default now(),
  view_count integer not null default 0 check (view_count >= 0),
  is_active boolean not null default true
);

create table if not exists public.greeting_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);

alter table public.shared_greetings enable row level security;
alter table public.greeting_rate_limits enable row level security;
revoke all on public.shared_greetings from anon, authenticated;
revoke all on public.greeting_rate_limits from anon, authenticated;

create or replace function public.create_shared_greeting(
  p_sender_name text, p_recipient_name text, p_message text,
  p_signature text, p_theme text, p_visitor_ip text
) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp
as $$
declare
  v_now timestamptz := now();
  v_start timestamptz := date_trunc('hour', now());
  v_count integer;
  v_hash text;
  v_code text;
begin
  if char_length(trim(p_sender_name)) not between 1 and 60
    or char_length(trim(p_recipient_name)) not between 1 and 60
    or char_length(trim(p_message)) not between 1 and 500
    or char_length(coalesce(trim(p_signature),'')) > 60
    or p_theme not in ('midnight-purple','golden-celebration','elegant-midnight','cosmic-dreams') then
    raise exception 'Invalid greeting fields' using errcode = '22023';
  end if;
  v_hash := encode(digest(coalesce(p_visitor_ip,'unknown'), 'sha256'), 'hex');
  insert into public.greeting_rate_limits(ip_hash,window_started_at,request_count)
  values(v_hash,v_start,1)
  on conflict(ip_hash) do update set
    request_count = case when public.greeting_rate_limits.window_started_at < v_start then 1 else public.greeting_rate_limits.request_count + 1 end,
    window_started_at = case when public.greeting_rate_limits.window_started_at < v_start then v_start else public.greeting_rate_limits.window_started_at end
  returning request_count into v_count;
  if v_count > 10 then raise exception 'Too many greetings from this connection. Please try again later.' using errcode = 'P0001'; end if;
  v_code := encode(gen_random_bytes(12), 'hex');
  insert into public.shared_greetings(share_code,sender_name,recipient_name,message,signature,theme)
  values(v_code,trim(p_sender_name),trim(p_recipient_name),trim(p_message),coalesce(trim(p_signature),''),p_theme);
  return jsonb_build_object('share_code',v_code);
end;
$$;

create or replace function public.read_shared_greeting(p_share_code text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_result jsonb;
begin
  update public.shared_greetings set view_count = view_count + 1
  where share_code = p_share_code and is_active = true
  returning jsonb_build_object('id',id,'share_code',share_code,'sender_name',sender_name,
    'recipient_name',recipient_name,'message',message,'signature',signature,'theme',theme,
    'created_at',created_at,'view_count',view_count) into v_result;
  return v_result;
end;
$$;

revoke all on function public.create_shared_greeting(text,text,text,text,text,text) from public, anon, authenticated;
revoke all on function public.read_shared_greeting(text) from public, anon, authenticated;
grant execute on function public.create_shared_greeting(text,text,text,text,text,text) to service_role;
grant execute on function public.read_shared_greeting(text) to service_role;
