create or replace procedure create_review (prod as int, rating as int, cont as varchar(500), usr as int)
--what if we make our own status codes or do we just let it throw an error 
AS
$$
begin
    select so.id from sale_order so, sale_order_item soi 
    WHERE
    so.member_id = usr
    and so.status = "COMPLETED"
    and so.id = soi.sale_order_id;
    IF NOT FOUND THEN 
    RAISE EXCEPTION 'user cannot review this product';
    END IF;
    -- we do need to make sure the rating isnt more than 5 
    IF rating > 5 OR rating < 1 THEN
    RAISE EXCEPTION 'invalid rating input';
    END IF;
    
    INSERT INTO reviews (rating, cont, prod_id, usr_id)
    VALUES (rating, cont, prod, usr);
    IF FOUND THEN 
    RAISE notice 'review created sucessfully';
    else 
    raise EXCEPTION 'review could not be created'
    end if;
end;
$$
LANGUAGE plpgsql
;

--this is the one to get the list of eligible items for the user to review
create or replace function get_eligible(id as int)
returns table(
--we wanna return the id of the product as well as the name
id int,
name varchar(255)
)
AS $$
BEGIN
    --make a temporary table of all the eligible product ids for reviewing
    return query select p.id, p.name from product p, sale_order so, sale_order_item soi
    WHERE 
    so.member_id = id
    AND so.status = 'COMPLETED'
    AND so.id = soi.sale_order_id
    AND soi.product_id = p.id;
END;
$$
LANGUAGE plpgsql
;

create or replace function get_reviews (id as int)
returns table (
id int,
name varchar (255),
rating int,
text varchar(500),
updated (time)
)
AS
$$
BEGIN
    RETURN QUERY SELECT r.id, p.name, r.rating, r.cont, r.last_updated FROM reviews r, product p
    WHERE r.usr_id = id
    and r.prod_id = p.id;
END;
$$
LANGUAGE plpgsql
;

create or replace procedure delete_review (usr_id as int, rev_id as int)
AS
$$
BEGIN
--firstly we wanna make sure that the user has permission to change this review
    SELECT * FROM reviews r WHERE r.id= rev_id
    AND r.usr_id = usr_id;
    IF NOT FOUND THEN
    RAISE EXCEPTION 'user cannot edit this review or review does not exist';
    END IF;

    --alright so now we just delete it and raise a notice that its been deleted
    DELETE FROM reviews WHERE id = rev_id;
    IF FOUND THEN
    raise notice 'review deleted sucessfully';
    ELSE 
    raise EXCEPTION 'review could not be deleted'
    END IF;
END;
$$
LANGUAGE plpgsql
;

create or replace procedure update_review (rev_id as int, rating as int ,txt as varchar(500), uid as int)
AS
$$
BEGIN
    IF rating > 5 OR rating < 1 THEN
    RAISE EXCEPTION 'invalid rating input';
    END IF;

    update reviews r
    SET r.rating = rating,
    cont = txt,
    last_updated = now()
    WHERE r.id = rev_id and r.usr_id = uid;
    IF FOUND THEN
        RAISE NOTICE 'review updated sucessfully';
    ELSE
        RAISE EXCEPTION 'review does not exist or user cannot edit review';
    END IF;
END;
