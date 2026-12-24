create table payments(application_id uuid primary key references applications on delete cascade,
 state text not null check(state in('quoted','accepted','invoiced','paid','refunded','cancelled')),updated timestamptz not null default now());
create table hold_requests(id uuid primary key default gen_random_uuid(),user_id uuid not null references users,
 reason text not null check(reason in('capital_gains','business','house_property','foreign','other')),created timestamptz not null default now());
create index on hold_requests(user_id);
