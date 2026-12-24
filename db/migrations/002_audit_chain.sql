create table audit_log(id bigserial primary key,user_id uuid,action text not null,target uuid,at timestamptz not null default clock_timestamp(),
 prev_hash text not null default '',hash text not null default '');
create function audit_digest(prev text,r audit_log) returns text language sql stable as $$
 select encode(sha256(convert_to(jsonb_build_array(prev,r.id,r.user_id,r.action,r.target,extract(epoch from r.at))::text,'UTF8')),'hex') $$;
create function audit_chain() returns trigger language plpgsql as $$ begin
 perform pg_advisory_xact_lock(727001);
 new.id:=nextval('audit_log_id_seq'); -- assigned under the lock so id order equals chain order
 new.prev_hash:=coalesce((select hash from audit_log order by id desc limit 1),'');
 new.hash:=audit_digest(new.prev_hash,new);
 return new; end $$;
create trigger audit_chain before insert on audit_log for each row execute function audit_chain();
create function audit_locked() returns trigger language plpgsql as $$ begin raise exception 'audit_log is append-only'; end $$;
create trigger audit_locked before update or delete or truncate on audit_log for each statement execute function audit_locked();
-- Returns ids of broken links. No rows means the chain is consistent.
create view audit_broken as select a.id from (select l as r,lag(hash,1,'') over(order by id) as expected,l.* from audit_log l) a
 where a.prev_hash<>a.expected or a.hash<>audit_digest(a.prev_hash,a.r);
