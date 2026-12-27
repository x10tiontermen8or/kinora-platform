-- KINORA Analytics Views (safe SECURITY INVOKER views for founder metrics)
-- Use these to tune SmartMatch weights and measure real collaboration health.

create or replace view public.vw_skill_demand
with (security_invoker = true) as
select
  s.id as skill_id,
  s.name as skill_name,
  s.category,
  count(*) filter (where us.direction = 'OFFER') as offer_count,
  count(*) filter (where us.direction = 'NEED') as need_count,
  case
    when count(*) filter (where us.direction = 'OFFER') = 0
      then count(*) filter (where us.direction = 'NEED')::numeric
    else round(
      (count(*) filter (where us.direction = 'NEED'))::numeric /
      greatest(1, count(*) filter (where us.direction = 'OFFER'))::numeric,
      2
    )
  end as demand_supply_ratio
from public.skills s
left join public.user_skills us on us.skill_id = s.id
group by s.id, s.name, s.category
order by need_count desc, offer_count asc;

create or replace view public.vw_exchange_funnel
with (security_invoker = true) as
select
  exchange_type,
  status,
  count(*) as total_exchanges,
  coalesce(sum(agreed_credits), 0) as total_credits_volume
from public.exchanges
group by exchange_type, status
order by exchange_type, status;

create or replace view public.vw_user_reputation_summary
with (security_invoker = true) as
select
  p.id as user_id,
  p.username,
  p.full_name,
  p.location,
  count(r.id) as review_count,
  coalesce(round(avg((r.reliability + r.communication + r.skill_usefulness + r.task_completion + r.collaboration) / 5.0) * 20, 1), 0) as trust_score_100,
  coalesce(round(avg(r.reliability) * 20, 1), 0) as reliability_100,
  coalesce(round(avg(r.communication) * 20, 1), 0) as communication_100
from public.profiles p
left join public.reviews r on r.reviewee_id = p.id
group by p.id, p.username, p.full_name, p.location;
