import { MATCH_WEIGHTS } from "@kinora/config";
import type {
  CircularMatch,
  MatchCompatibility,
  MatchRecommendation,
  Profile,
} from "@kinora/types";

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

function skillOverlap(a: string[], b: string[]): string[] {
  const bSet = new Set(b.map((s) => s.toLowerCase()));
  return a.filter((s) => bSet.has(s.toLowerCase()));
}

function calcAvailabilityScore(me: Profile, other: Profile): number {
  if (!me.availability.length || !other.availability.length) return 50;
  const myKeys = new Set(me.availability.map((s) => `${s.day}:${s.slot}`));
  const shared = other.availability.filter((s) => myKeys.has(`${s.day}:${s.slot}`)).length;
  const maxPossible = Math.min(me.availability.length, other.availability.length);
  return clamp(40 + (shared / Math.max(1, maxPossible)) * 60);
}

function calcGoalScore(me: Profile, other: Profile): number {
  if (!me.goals.length || !other.goals.length) return 50;
  const shared = skillOverlap(me.goals, other.goals).length;
  const base = 45 + (shared / Math.max(1, Math.min(me.goals.length, other.goals.length))) * 55;
  return clamp(base);
}

function calcExperienceScore(me: Profile, other: Profile): number {
  const myAvg =
    me.skillsOffered.reduce((sum, s) => sum + s.proficiency, 0) /
    Math.max(1, me.skillsOffered.length);
  const otherAvg =
    other.skillsOffered.reduce((sum, s) => sum + s.proficiency, 0) /
    Math.max(1, other.skillsOffered.length);
  const diff = Math.abs(myAvg - otherAvg);
  return clamp(100 - diff * 18);
}

function calcTrustScore(other: Profile): number {
  const r = other.reputation;
  const avg =
    (r.reliability + r.communication + r.skillUsefulness + r.taskCompletion + r.collaboration) / 5;
  return clamp(avg);
}

/**
 * SmartMatch v1: M = 0.35C + 0.25G + 0.20A + 0.10E + 0.10T
 * Scores complementary fit between the current user and a candidate profile.
 */
export function scoreCandidate(me: Profile, candidate: Profile): MatchRecommendation {
  const myOffers = me.skillsOffered.map((s) => s.skillName);
  const myNeeds = me.skillsNeeded.map((s) => s.skillName);
  const theirOffers = candidate.skillsOffered.map((s) => s.skillName);
  const theirNeeds = candidate.skillsNeeded.map((s) => s.skillName);

  // What they can teach me
  const offerMatch = skillOverlap(theirOffers, myNeeds);
  // What I can teach them
  const needMatch = skillOverlap(myOffers, theirNeeds);

  const isMutualDirect = offerMatch.length > 0 && needMatch.length > 0;

  let complementary = 20;
  if (isMutualDirect) {
    complementary = 82 + Math.min(18, (offerMatch.length + needMatch.length - 2) * 9);
  } else if (offerMatch.length > 0) {
    complementary = 62 + Math.min(16, (offerMatch.length - 1) * 8);
  } else if (needMatch.length > 0) {
    complementary = 48 + Math.min(12, (needMatch.length - 1) * 6);
  }

  const compatibility: MatchCompatibility = {
    complementary: clamp(complementary),
    goals: calcGoalScore(me, candidate),
    availability: calcAvailabilityScore(me, candidate),
    experience: calcExperienceScore(me, candidate),
    trust: calcTrustScore(candidate),
  };

  const matchScore = clamp(
    compatibility.complementary * MATCH_WEIGHTS.complementary +
      compatibility.goals * MATCH_WEIGHTS.goals +
      compatibility.availability * MATCH_WEIGHTS.availability +
      compatibility.experience * MATCH_WEIGHTS.experience +
      compatibility.trust * MATCH_WEIGHTS.trust,
  );

  let reason = `Shares overlapping availability and goals with strong community reliability.`;
  if (isMutualDirect) {
    reason = `Mutual swap: they teach ${offerMatch[0]} and want to learn ${needMatch[0]}.`;
  } else if (offerMatch.length > 0) {
    reason = `Offers ${offerMatch[0]} (ideal for a credit exchange or learning session).`;
  } else if (needMatch.length > 0) {
    reason = `Needs ${needMatch[0]} — you could earn credits teaching them.`;
  }

  return {
    matchId: `match-${me.id}-${candidate.id}`,
    candidate,
    matchScore,
    compatibility,
    reason,
    isMutualDirect,
    offerMatch,
    needMatch,
  };
}

export function rankMatches(me: Profile, candidates: Profile[]): MatchRecommendation[] {
  return candidates
    .filter((c) => c.id !== me.id)
    .map((candidate) => scoreCandidate(me, candidate))
    .sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Finds 3-person circular skill cycles (A -> B -> C -> A).
 * Never commits participants automatically — proposes cycles for mutual confirmation.
 */
export function findCircularMatches(me: Profile, pool: Profile[]): CircularMatch[] {
  const others = pool.filter((p) => p.id !== me.id);
  const cycles: CircularMatch[] = [];

  const canTeach = (teacher: Profile, learner: Profile): string | null => {
    const overlap = skillOverlap(
      teacher.skillsOffered.map((s) => s.skillName),
      learner.skillsNeeded.map((s) => s.skillName),
    );
    return overlap[0] ?? null;
  };

  for (const b of others) {
    const bTeachesMe = canTeach(b, me);
    if (!bTeachesMe) continue;

    for (const c of others) {
      if (c.id === b.id) continue;
      const cTeachesB = canTeach(c, b);
      const meTeachesC = canTeach(me, c);
      if (cTeachesB && meTeachesC) {
        const trustAvg =
          (calcTrustScore(me) + calcTrustScore(b) + calcTrustScore(c)) / 3;
        cycles.push({
          id: `cycle-${me.id}-${b.id}-${c.id}`,
          nodes: [
            { profile: me, teaches: meTeachesC, learns: bTeachesMe },
            { profile: b, teaches: bTeachesMe, learns: cTeachesB },
            { profile: c, teaches: cTeachesB, learns: meTeachesC },
          ],
          score: clamp(trustAvg * 0.4 + 92 * 0.6),
          summary: `You teach ${meTeachesC} to ${c.fullName.split(" ")[0]}, who teaches ${cTeachesB} to ${b.fullName.split(" ")[0]}, who teaches you ${bTeachesMe}.`,
        });
      }
    }
  }

  return cycles.slice(0, 3);
}
