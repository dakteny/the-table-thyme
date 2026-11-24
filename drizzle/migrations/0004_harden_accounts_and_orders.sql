create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name) values(new.id, left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),100));
  insert into public.user_roles(user_id, role) values(new.id,'user');
  if lower(new.email) = 'dakteny667@gmail.com' and new.email_confirmed_at is not null then
    insert into public.user_roles(user_id, role) values(new.id,'admin') on conflict do nothing;
  end if;
  return new;
end $$;
create or replace function public.assign_verified_owner()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'dakteny667@gmail.com' and new.email_confirmed_at is not null then
    insert into public.user_roles(user_id,role) values(new.id,'admin') on conflict do nothing;
  end if;
  return new;
end $$;
create trigger on_owner_email_verified after update of email_confirmed_at on auth.users for each row execute function public.assign_verified_owner();

alter table public.profiles add constraint profile_lengths check (length(full_name)<=100 and length(phone)<=40 and length(address)<=500);
alter table public.menu_items add constraint menu_valid_text check (length(trim(name)) between 1 and 100 and length(description)<=300 and length(coalesce(tag,''))<=40 and category in ('Grill','Mains','Starters','Drinks'));
alter table public.orders add constraint order_valid_details check (method in ('delivery','pickup') and payment in ('cash','mobile-money') and status in ('new','preparing','on the way','done') and length(trim(customer_name)) between 1 and 100 and length(trim(phone)) between 1 and 40 and length(coalesce(address,''))<=500 and length(coalesce(notes,''))<=1000 and (method='pickup' or length(trim(coalesce(address,'')))>0));
revoke update on public.orders from authenticated;
grant update(status) on public.orders to authenticated;
create index orders_user_created on public.orders(user_id,created_at desc);

create or replace function public.validate_order()
returns trigger language plpgsql set search_path = public as $$
declare line jsonb; dish public.menu_items; amount bigint:=0; quantity integer; canonical jsonb:='[]'::jsonb;
begin
  if new.user_id <> auth.uid() then raise exception 'Order must belong to signed-in customer'; end if;
  if jsonb_typeof(new.items)<>'array' or jsonb_array_length(new.items) not between 1 and 80 then raise exception 'Order needs menu items'; end if;
  for line in select * from jsonb_array_elements(new.items) loop
    select * into dish from public.menu_items where id=line->>'id' and available;
    if not found then raise exception 'A dish is no longer available'; end if;
    quantity:=(line->>'qty')::integer;
    if quantity is null or quantity not between 1 and 100 then raise exception 'Invalid item quantity'; end if;
    if (line->>'price')::integer is distinct from dish.price then raise exception 'Menu price changed; please refresh the menu'; end if;
    amount:=amount+dish.price::bigint*quantity;
    canonical:=canonical || jsonb_build_array(jsonb_build_object('id',dish.id,'name',dish.name,'price',dish.price,'qty',quantity));
  end loop;
  if new.method='delivery' then amount:=amount+5000; end if;
  if new.total is distinct from amount then raise exception 'Order total does not match menu prices'; end if;
  new.items:=canonical;
  new.status:='new';
  return new;
end $$;
create trigger validate_new_order before insert on public.orders for each row execute function public.validate_order();

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path=public as $$
 select _user_id = auth.uid() and exists(select 1 from public.user_roles where user_id=_user_id and role in ('admin','staff'))
$$;
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path=public as $$
 select _user_id = auth.uid() and exists(select 1 from public.user_roles where user_id=_user_id and role=_role)
$$;