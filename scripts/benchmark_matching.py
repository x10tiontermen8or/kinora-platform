#!/usr/bin/env python3
"""
KINORA SmartMatch Benchmark Script
Benchmarks complementary scoring and 3-way circular cycle detection
across synthetic user cohorts before deploying matching changes.

Usage:
    python scripts/benchmark_matching.py
"""

from __future__ import annotations

import random
import time
from dataclasses import dataclass

SKILLS = [
    "UI/UX Design",
    "Brand Identity",
    "Motion Design",
    "Frontend Dev",
    "Backend APIs",
    "Android / Expo",
    "Python & AI",
    "Arduino & IoT",
    "PCB Design",
    "3D CAD & Printing",
    "Video Editing",
    "Copywriting",
    "Growth Marketing",
    "Product Strategy",
]

SLOTS = [
    "MON:EVENING",
    "TUE:EVENING",
    "WED:EVENING",
    "THU:EVENING",
    "SAT:AFTERNOON",
    "SUN:MORNING",
]

WEIGHTS = {
    "complementary": 0.35,
    "goals": 0.25,
    "availability": 0.20,
    "experience": 0.10,
    "trust": 0.10,
}


@dataclass(frozen=True)
class SyntheticUser:
    user_id: int
    offers: frozenset[str]
    needs: frozenset[str]
    slots: frozenset[str]
    trust: float


def generate_cohort(count: int, seed: int = 42) -> list[SyntheticUser]:
    rng = random.Random(seed)
    users: list[SyntheticUser] = []
    for i in range(count):
        picks = rng.sample(SKILLS, 4)
        offers = frozenset(picks[:2])
        needs = frozenset(picks[2:])
        slots = frozenset(rng.sample(SLOTS, 3))
        trust = rng.uniform(72.0, 99.0)
        users.append(SyntheticUser(i, offers, needs, slots, trust))
    return users


def score_pair(me: SyntheticUser, other: SyntheticUser) -> float:
    they_teach_me = len(other.offers & me.needs)
    i_teach_them = len(me.offers & other.needs)

    if they_teach_me and i_teach_them:
        comp = 82.0 + min(18.0, (they_teach_me + i_teach_them - 2) * 9.0)
    elif they_teach_me:
        comp = 62.0
    elif i_teach_them:
        comp = 48.0
    else:
        comp = 20.0

    shared_slots = len(me.slots & other.slots)
    avail = 40.0 + (shared_slots / 3.0) * 60.0
    goals = 75.0
    exp = 85.0
    return (
        comp * WEIGHTS["complementary"]
        + goals * WEIGHTS["goals"]
        + avail * WEIGHTS["availability"]
        + exp * WEIGHTS["experience"]
        + other.trust * WEIGHTS["trust"]
    )


def find_three_way_cycles(me: SyntheticUser, pool: list[SyntheticUser], limit: int = 5) -> int:
    count = 0
    for b in pool:
        if b.user_id == me.user_id or not (b.offers & me.needs):
            continue
        for c in pool:
            if c.user_id in (me.user_id, b.user_id):
                continue
            if (c.offers & b.needs) and (me.offers & c.needs):
                count += 1
                if count >= limit:
                    return count
    return count


def run_benchmark(size: int) -> None:
    cohort = generate_cohort(size)
    me = cohort[0]

    t0 = time.perf_counter()
    scores = [score_pair(me, other) for other in cohort[1:]]
    t1 = time.perf_counter()

    top_score = max(scores) if scores else 0.0
    mutual_count = sum(1 for o in cohort[1:] if (o.offers & me.needs) and (me.offers & o.needs))

    t2 = time.perf_counter()
    cycles = find_three_way_cycles(me, cohort[1:])
    t3 = time.perf_counter()

    print(
        f"Cohort {size:>4} users | "
        f"rank: {(t1 - t0) * 1000:6.2f} ms | "
        f"top={top_score:5.1f} | "
        f"mutual={mutual_count:>3} | "
        f"3-way cycles={cycles} ({(t3 - t2) * 1000:5.2f} ms)"
    )


if __name__ == "__main__":
    print("KINORA SmartMatch Benchmark (Python)")
    print("-" * 78)
    for n in (50, 200, 500, 1000):
        run_benchmark(n)
