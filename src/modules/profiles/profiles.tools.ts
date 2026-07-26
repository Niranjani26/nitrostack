import { dbService, UserProfile } from '../db/db.service';
import { generateQRDataUrl } from '../connections/qr.service';

export interface CreateProfileParams {
  name: string;
  role: string;
  company: string;
  industry: string;
  bio: string;
  looking_for: string[];
  offering: string[];
  email: string;
  avatar?: string;
  password?: string;
}

/**
 * Tool: createProfile
 * Description: Registers a new attendee profile in the event system and generates their QR badge ID.
 */
export async function createProfile(params: CreateProfileParams): Promise<{ user: UserProfile; qrDataUrl: string; isExisting?: boolean }> {
  if (!params.name || !params.email || !params.role || !params.industry) {
    throw new Error('Name, Email Address, Role, and Industry are required fields.');
  }

  // Prevent duplicate profiles by checking if an attendee with the same email already exists
  const allUsers = await dbService.getAllUsers();
  const normalizedEmail = params.email.trim().toLowerCase();
  const existingUser = allUsers.find(u => u.email && u.email.trim().toLowerCase() === normalizedEmail);

  if (existingUser) {
    throw new Error(`An account with email "${params.email}" already exists! Please switch to "Already Have Account" to log in.`);
  }

  const defaultAvatar = params.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(params.name)}`;

  const user = await dbService.createUser({
    name: params.name,
    role: params.role,
    company: params.company || 'Stealth / Independent',
    industry: params.industry,
    bio: params.bio || '',
    looking_for: Array.isArray(params.looking_for) ? params.looking_for : [],
    offering: Array.isArray(params.offering) ? params.offering : [],
    email: normalizedEmail,
    avatar: defaultAvatar,
    password: params.password || 'password123',
  });

  const qrDataUrl = await generateQRDataUrl(user.qr_code_id);

  return { user, qrDataUrl, isExisting: false };
}

/**
 * Tool: getProfile
 * Description: Retrieves an attendee profile by ID.
 */
export async function getProfile(userId: string): Promise<UserProfile | null> {
  return await dbService.getUserById(userId);
}

/**
 * Resource / Tool: getAllProfiles
 * Description: Lists all registered event attendee profiles.
 */
export async function getAllProfiles(): Promise<UserProfile[]> {
  return await dbService.getAllUsers();
}
