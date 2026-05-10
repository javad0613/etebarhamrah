insert into auth.users (
  id, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  aud, role
)
values
('258f1c04-ca99-4f1c-b0ca-09d8991ee7ae','09126908715@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated'),
('9f688060-d6fa-42d0-90f9-d130c577aa93','09165845578@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated'),
('86cb67c3-b663-4cb4-aa83-de47883105d1','09991661717@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated'),
('bcaee136-af79-47cb-b81e-1a4982246f15','user4@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated'),
('8a3d9550-3bc4-41b0-ba55-16c3b78ea6a7','09163002552@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated'),
('1d31a353-a1c6-4369-9410-d83afe286fee','09165844778@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated'),
('1f3bcdb1-a6ee-42a5-8e5d-5e47007faa34','09012757898@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated'),
('810b60c6-af39-4655-a4b4-8a6781a695e7','09364201857@local.test',crypt('12345678', gen_salt('bf')),now(),now(),now(),'{"provider":"email","providers":["email"]}','{}','authenticated','authenticated')
on conflict (id) do nothing;