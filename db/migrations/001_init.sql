create table users(id uuid primary key default gen_random_uuid(),name text not null,email text unique not null,password text not null,
 role text not null default 'client' check(role in('client','staff','ca','admin')),failed int not null default 0,locked_until timestamptz);
create table sessions(token_hash text primary key,user_id uuid not null references users on delete cascade,expires timestamptz not null);
create index on sessions(user_id);
create table rate_limits(key text primary key,hits int not null,reset_at timestamptz not null);
create table tax_rules(ay text not null,version int not null,rules jsonb not null,effective_from date not null,effective_to date,
 source_url text,reviewer text,reviewed_at timestamptz,primary key(ay,version));
create table applications(id uuid primary key default gen_random_uuid(),user_id uuid not null references users,ay text not null,rules_version int not null,
 input jsonb not null,result jsonb not null,fee int not null,status text not null default 'New Request',remarks text not null default '',created timestamptz not null default now(),
 foreign key(ay,rules_version) references tax_rules);
create index on applications(user_id);
-- Version 1 is unreviewed: no official source or reviewer recorded yet.
insert into tax_rules(ay,version,effective_from,effective_to,rules) values('2026-27',1,'2025-04-01','2026-03-31','{"due":"2026-07-31","belatedBy":"2026-12-31","fee":499,"cess":0.04,"limit":5000000,
"new":{"std":75000,"slabs":[[400000,0],[800000,0.05],[1200000,0.1],[1600000,0.15],[2000000,0.2],[2400000,0.25],[null,0.3]],"rebateUpTo":1200000,"rebate":60000,"marginal":true},
"old":{"std":50000,"slabs":[[250000,0],[500000,0.05],[1000000,0.2],[null,0.3]],"rebateUpTo":500000,"rebate":12500,"marginal":false,"cap80c":150000}}');
