create table public.reviews(
--alright so what do we need to do here
id serial PRIMARY KEY,
rating int not null,
cont varchar(500) not null,
last_updated timestamp default now() not null,
prod_id int not null,
usr_id int not null,
constraint fk_prod_review FOREIGN key (prod_id) references public.product(id)
on delete cascade,
constraint fk_usr_review FOREIGN key (usr_id) references public.member(id)
on delete cascade
);
create table public.comments(
id serial PRIMARY KEY,
cont varchar(500) not null,
rev_id int not null,
usr_id int not null,
constraint fk_cmt_rev foreign key (rev_id) references public.reviews(id)
on delete cascade,
constraint fk_cmt_usr foreign key (usr_id) references public.member(id)
on delete cascade
);
--we wanna have them cascade since thats just what makes the most sense we cant have comments with no review etc.
