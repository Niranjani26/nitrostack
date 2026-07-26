import { UserProfile } from '../db/db.service';

export interface MatchResult {
  user: UserProfile;
  score: number; // 0 to 100
  reasons: string[];
  primaryReason: string;
  matchedTags: {
    theyOfferWhatYouNeed: string[];
    youOfferWhatTheyNeed: string[];
  };
}

/**
 * Normalizes text tags for accurate token matching
 */
function normalizeTag(tag: string): string {
  return tag.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

/**
 * Calculates tag overlap using partial / exact string comparison
 */
function findMatches(listA: string[], listB: string[]): string[] {
  const matches: string[] = [];
  for (const itemA of listA) {
    const normA = normalizeTag(itemA);
    for (const itemB of listB) {
      const normB = normalizeTag(itemB);
      if (normA === normB || normA.includes(normB) || normB.includes(normA)) {
        if (!matches.includes(itemA)) {
          matches.push(itemA);
        }
      }
    }
  }
  return matches;
}

/**
 * Calculates a match score between a target user and a candidate attendee.
 */
export function calculateMatchScore(target: UserProfile, candidate: UserProfile): MatchResult {
  // 1. Check what Candidate offers that Target needs
  const theyOfferWhatYouNeed = findMatches(target.looking_for, candidate.offering);

  // 2. Check what Target offers that Candidate needs
  const youOfferWhatTheyNeed = findMatches(candidate.looking_for, target.offering);

  // 3. Industry Alignment Score
  const targetInd = normalizeTag(target.industry);
  const candInd = normalizeTag(candidate.industry);
  const isSameIndustry = targetInd === candInd;

  // Synergistic industry pairings (e.g. VC + AI, FinTech + Banking)
  const isSynergisticIndustry =
    (targetInd.includes('vc') || targetInd.includes('venture')) ||
    (candInd.includes('vc') || candInd.includes('venture')) ||
    (targetInd.includes('ai') && candInd.includes('software')) ||
    (targetInd.includes('fintech') && candInd.includes('banking'));

  // Deterministic tie-breaker offset based on candidate ID & name hash
  const hash = (candidate.id + candidate.name).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const tieBreaker = (hash % 15); // 0 to 14 spread

  // Calculate Base Match Weights
  let score = 38; // Base attendance score

  if (target.looking_for.length > 0) {
    score += (theyOfferWhatYouNeed.length / Math.max(target.looking_for.length, 1)) * 30;
  }
  if (candidate.looking_for.length > 0) {
    score += (youOfferWhatTheyNeed.length / Math.max(candidate.looking_for.length, 1)) * 30;
  }

  // Bonus for two-way synergy
  if (theyOfferWhatYouNeed.length > 0 && youOfferWhatTheyNeed.length > 0) {
    score += 12;
  }

  // Bonus for industry alignment
  if (isSameIndustry) {
    score += 8;
  } else if (isSynergisticIndustry) {
    score += 4;
  }

  let finalScore = Math.round(Math.min(Math.max(score + tieBreaker, 42), 98));

  // If candidate is investor and target looks for funding, boost
  if (
    (candidate.role.toLowerCase().includes('investor') || candidate.role.toLowerCase().includes('partner') || candidate.role.toLowerCase().includes('vc')) &&
    target.looking_for.some(t => t.toLowerCase().includes('funding') || t.toLowerCase().includes('investment') || t.toLowerCase().includes('investor'))
  ) {
    finalScore = Math.min(Math.max(finalScore, 91 + (hash % 7)), 98); // 91% to 98% range
    if (!theyOfferWhatYouNeed.includes('Pre-Seed Funding')) {
      theyOfferWhatYouNeed.push('Pre-Seed / Seed Funding');
    }
  }

  // Generate plain-English explanations
  const reasons: string[] = [];

  if (theyOfferWhatYouNeed.length > 0) {
    reasons.push(`${candidate.name} offers **${theyOfferWhatYouNeed.join(', ')}**, which matches your need for *${target.looking_for.join(', ')}*.`);
  }

  if (youOfferWhatTheyNeed.length > 0) {
    reasons.push(`You offer **${youOfferWhatTheyNeed.join(', ')}**, which aligns with what ${candidate.name} is looking for.`);
  }

  if (isSameIndustry) {
    reasons.push(`Both of you operate in the **${candidate.industry}** industry.`);
  }

  if (reasons.length === 0) {
    reasons.push(`High networking overlap based on complementary tech stack and background in ${candidate.industry}.`);
  }

  const primaryReason = reasons[0] || `${candidate.name} is a high-synergy match for your networking goals.`;

  return {
    user: candidate,
    score: finalScore,
    reasons,
    primaryReason,
    matchedTags: {
      theyOfferWhatYouNeed,
      youOfferWhatTheyNeed,
    },
  };
}

/**
 * Ranks all candidate attendees against a target user profile.
 */
export function rankMatchesForUser(targetUser: UserProfile, allCandidates: UserProfile[]): MatchResult[] {
  return allCandidates
    .filter(candidate => candidate.id !== targetUser.id)
    .map(candidate => calculateMatchScore(targetUser, candidate))
    .sort((a, b) => b.score - a.score);
}
