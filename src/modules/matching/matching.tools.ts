import { dbService } from '../db/db.service';
import { rankMatchesForUser, MatchResult } from './matching.service';
import { generateAIFollowUp, FollowUpOptions, GeneratedEmailDraft } from './ai-followup.service';

export interface GetMatchesParams {
  userId: string;
  limit?: number;
}

/**
 * Tool: getMatches
 * Description: Ranks all attendees against the current user by compatibility score and provides plain-English match reasons.
 */
export async function getMatches(params: GetMatchesParams): Promise<{ targetUser: any; matches: MatchResult[] }> {
  const { userId, limit = 15 } = params;

  const allUsers = await dbService.getAllUsers();
  let targetUser = await dbService.getUserById(userId);

  if (!targetUser) {
    targetUser = allUsers.find(u => u.id === userId) || allUsers[0];
  }

  const matches = rankMatchesForUser(targetUser, allUsers);

  return {
    targetUser,
    matches: matches.slice(0, limit),
  };
}

export interface GenerateFollowupParams {
  senderId: string;
  recipientId: string;
  notes?: string;
  tone?: 'professional' | 'casual' | 'investor_pitch';
  eventName?: string;
}

/**
 * Tool: generateFollowup
 * Description: Auto-generates a personalized follow-up email draft incorporating meeting notes and attendee profiles.
 */
export async function generateFollowup(params: GenerateFollowupParams): Promise<{ draft: GeneratedEmailDraft; sender: any; recipient: any }> {
  const sender = await dbService.getUserById(params.senderId);
  const recipient = await dbService.getUserById(params.recipientId);

  if (!sender) throw new Error(`Sender user with ID ${params.senderId} not found.`);
  if (!recipient) throw new Error(`Recipient user with ID ${params.recipientId} not found.`);

  const draft = await generateAIFollowUp({
    sender,
    recipient,
    notes: params.notes,
    tone: params.tone,
    eventName: params.eventName || 'Tech Open Innovation Summit',
  });

  return {
    draft,
    sender,
    recipient,
  };
}
