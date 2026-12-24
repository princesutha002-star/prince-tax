alter table applications add column assigned_to uuid references users;
create index on applications(assigned_to);
create table drafts(user_id uuid primary key references users on delete cascade,data jsonb not null,updated timestamptz not null default now());
create table status_history(id bigserial primary key,application_id uuid not null references applications on delete cascade,status text not null,at timestamptz not null default now());
create index on status_history(application_id);
insert into status_history(application_id,status,at) select id,status,created from applications;
create function log_status() returns trigger language plpgsql as $$ begin
 if tg_op='INSERT' or new.status is distinct from old.status then
  insert into status_history(application_id,status) values(new.id,new.status);
 end if; return new; end $$;
create trigger log_status after insert or update on applications for each row execute function log_status();
alter table tax_rules add constraint review_needs_source check(reviewed_at is null or (source_url is not null and reviewer is not null));
