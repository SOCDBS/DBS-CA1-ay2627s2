create or replace function create_review (usr as int, cont as varchar(500), rating as int, prod as int)
--what if we make our own status codes or do we just let it throw an error 
return varchar(255) AS
$$
DEClARE
orders
out varchar(255);
begin


select 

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
    select id, name from products 
END