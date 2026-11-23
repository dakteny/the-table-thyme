create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','staff')) $$;

create table public.menu_items (
  id text primary key,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  category text not null,
  image_key text,
  tag text,
  available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.menu_items to anon;
grant select, insert, update, delete on public.menu_items to authenticated;
grant all on public.menu_items to service_role;
alter table public.menu_items enable row level security;
create policy "Anyone reads menu" on public.menu_items for select to anon, authenticated using (true);
create policy "Staff insert menu" on public.menu_items for insert to authenticated with check (public.is_staff(auth.uid()));
create policy "Staff update menu" on public.menu_items for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "Staff delete menu" on public.menu_items for delete to authenticated using (public.is_staff(auth.uid()));

insert into public.menu_items (id, name, description, price, category, image_key, tag, sort_order) values
('shaiyah','Shaiyah Mixed Grill','Charcoal-grilled goat and beef, kachumbari, and your choice of kisra or ugali.',45000,'Grill','nyama-choma','House favourite',1),
('nile-tilapia','Whole Nile Tilapia','Crisp-fried whole fish, sukuma greens, ugali and lemon.',40000,'Grill','tilapia',null,2),
('jollof','Jollof Rice & Chicken','Smoky tomato rice, flame-grilled chicken leg and sweet fried plantain.',30000,'Mains','jollof',null,3),
('pilau','Beef Pilau','Slow-cooked spiced rice with tender beef, served with fresh kachumbari.',28000,'Mains','pilau',null,4),
('injera','Injera Platter','Doro wat chicken stew, lentils and greens on soft injera — made for sharing.',50000,'Mains','injera','Serves 2',5),
('kisra-mullah','Kisra with Mullah','Thin sorghum flatbread with rich okra and dried-meat stew.',22000,'Mains',null,null,6),
('sambusa','Beef Sambusa (4 pcs)','Golden pastry filled with spiced minced beef, green chilli chutney.',12000,'Starters','samosa',null,7),
('ful','Ful Medames','Warm fava beans with oil, cumin and fresh bread.',10000,'Starters',null,null,8),
('mandazi','Mandazi (5 pcs)','Lightly sweet fried dough, cardamom and coconut.',6000,'Starters',null,null,9),
('chai','Spiced Chai','Black tea brewed with milk, ginger and cardamom.',4000,'Drinks',null,null,10),
('karkade','Karkadé (Hibiscus)','Chilled hibiscus with a touch of lime.',5000,'Drinks',null,null,11),
('passion','Fresh Passion Juice','Pressed every morning.',6000,'Drinks',null,null,12);

drop policy "Read own or admin" on public.orders;
create policy "Read own or staff" on public.orders for select to authenticated using (user_id = auth.uid() or public.is_staff(auth.uid()));
drop policy "Admin updates orders" on public.orders;
create policy "Staff update orders" on public.orders for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- Owner manages staff by email
create or replace function public.set_staff(_email text, _make_staff boolean)
returns text language plpgsql security definer set search_path = public
as $$
declare uid uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only the owner can manage staff'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(_email));
  if uid is null then return 'not_found'; end if;
  if _make_staff then
    insert into public.user_roles (user_id, role) values (uid, 'staff') on conflict do nothing;
  else
    delete from public.user_roles where user_id = uid and role = 'staff';
  end if;
  return 'ok';
end $$;
revoke execute on function public.set_staff(text, boolean) from anon, public;
grant execute on function public.set_staff(text, boolean) to authenticated;

create or replace function public.list_staff()
returns table (email text) language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only the owner can view staff'; end if;
  return query select u.email::text from public.user_roles r join auth.users u on u.id = r.user_id where r.role = 'staff' order by u.email;
end $$;
revoke execute on function public.list_staff() from anon, public;
grant execute on function public.list_staff() to authenticated;