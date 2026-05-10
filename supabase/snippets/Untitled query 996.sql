select i.*
from installments i
join orders o on o.id = i.order_id
where o.user_id = '55a123e5-9a47-44ab-b786-79b9a161fd6a'
order by i.due_date;