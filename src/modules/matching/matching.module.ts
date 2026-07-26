import { getMatches, generateFollowup } from './matching.tools';
import { rankMatchesForUser } from './matching.service';
import { generateAIFollowUp } from './ai-followup.service';

export class MatchingModule {
  public static tools = {
    getMatches,
    generateFollowup,
  };
  public static services = {
    rankMatchesForUser,
    generateAIFollowUp,
  };
}
