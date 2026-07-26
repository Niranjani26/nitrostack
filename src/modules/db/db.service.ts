import { createClient, SupabaseClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { config } from '../../config/env';

export interface UserProfile {
  id: string;
  name: string;
  role: string;
  company: string;
  industry: string;
  bio: string;
  looking_for: string[];
  offering: string[];
  email: string;
  avatar: string;
  qr_code_id: string;
  password?: string;
  created_at?: string;
}

export interface ConnectionRecord {
  id: string;
  user_a_id: string;
  user_b_id: string;
  note: string;
  connected_at: string;
}

export class DBService {
  private supabase: SupabaseClient | null = null;
  private memoryUsers: Map<string, UserProfile> = new Map();
  private memoryConnections: Map<string, ConnectionRecord> = new Map();
  private isSupabaseActive: boolean = false;

  constructor() {
    if (config.supabaseUrl && config.supabaseAnonKey) {
      try {
        this.supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
        this.isSupabaseActive = true;
        console.log('[DBService] Connected to Supabase backend.');
      } catch (err) {
        console.warn('[DBService] Supabase initialization failed, falling back to local memory store.', err);
        this.isSupabaseActive = false;
      }
    } else {
      console.log('[DBService] Using fast local memory store (Supabase keys not set).');
    }

    this.initLocalStore();
  }

  private initLocalStore() {
    try {
      const seedPath = path.resolve(process.cwd(), 'seed-data/attendees.json');
      if (fs.existsSync(seedPath)) {
        const raw = fs.readFileSync(seedPath, 'utf-8');
        const seedUsers: UserProfile[] = JSON.parse(raw);
        seedUsers.forEach(u => {
          this.memoryUsers.set(u.id, {
            ...u,
            password: u.password || 'password123',
            created_at: u.created_at || new Date().toISOString(),
          });
        });
        console.log(`[DBService] Loaded ${this.memoryUsers.size} seed attendees into memory store.`);
      }
    } catch (err) {
      console.error('[DBService] Error loading seed data:', err);
    }
  }

  private saveLocalStore() {
    try {
      const seedPath = path.resolve(process.cwd(), 'seed-data/attendees.json');
      const allUsers = Array.from(this.memoryUsers.values());
      fs.writeFileSync(seedPath, JSON.stringify(allUsers, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DBService] Error persisting attendees data:', err);
    }
  }

  async getAllUsers(): Promise<UserProfile[]> {
    if (this.isSupabaseActive && this.supabase) {
      try {
        const { data, error } = await this.supabase.from('users').select('*');
        if (!error && data) return data as UserProfile[];
      } catch (e) {
        console.warn('[DBService] Supabase query failed, using memory store fallback.', e);
      }
    }
    return Array.from(this.memoryUsers.values());
  }

  async getUserById(id: string): Promise<UserProfile | null> {
    if (this.isSupabaseActive && this.supabase) {
      try {
        const { data, error } = await this.supabase.from('users').select('*').eq('id', id).single();
        if (!error && data) return data as UserProfile;
      } catch (e) {
        // fallback
      }
    }
    return this.memoryUsers.get(id) || null;
  }

  async getUserByQR(qrCodeId: string): Promise<UserProfile | null> {
    const users = await this.getAllUsers();
    return users.find(u => u.qr_code_id === qrCodeId || u.id === qrCodeId) || null;
  }

  async createUser(profile: Omit<UserProfile, 'id' | 'qr_code_id' | 'created_at'>): Promise<UserProfile> {
    const id = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const qr_code_id = `QR_${profile.name.toUpperCase().replace(/\s+/g, '_')}_${Date.now()}`;
    const newUser: UserProfile = {
      ...profile,
      id,
      qr_code_id,
      created_at: new Date().toISOString(),
    };

    if (this.isSupabaseActive && this.supabase) {
      try {
        const { data, error } = await this.supabase.from('users').insert([newUser]).select().single();
        if (!error && data) return data as UserProfile;
      } catch (e) {
        console.warn('[DBService] Supabase insert failed, persisting to memory store.', e);
      }
    }

    this.memoryUsers.set(id, newUser);
    this.saveLocalStore();
    return newUser;
  }

  async createConnection(userAId: string, userBId: string, note: string = ''): Promise<ConnectionRecord> {
    const id = `conn_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const conn: ConnectionRecord = {
      id,
      user_a_id: userAId,
      user_b_id: userBId,
      note,
      connected_at: new Date().toISOString(),
    };

    if (this.isSupabaseActive && this.supabase) {
      try {
        const { data, error } = await this.supabase.from('connections').insert([conn]).select().single();
        if (!error && data) return data as ConnectionRecord;
      } catch (e) {
        console.warn('[DBService] Supabase connection insert failed, persisting to memory.', e);
      }
    }

    this.memoryConnections.set(id, conn);
    return conn;
  }

  async updateConnectionNote(connectionId: string, note: string): Promise<ConnectionRecord | null> {
    let conn = this.memoryConnections.get(connectionId);
    if (!conn) {
      // Find by user pair if connectionId is not direct key
      for (const c of this.memoryConnections.values()) {
        if (c.id === connectionId) {
          conn = c;
          break;
        }
      }
    }

    if (conn) {
      conn.note = note;
      this.memoryConnections.set(conn.id, conn);
      return conn;
    }

    if (this.isSupabaseActive && this.supabase) {
      try {
        const { data, error } = await this.supabase.from('connections').update({ note }).eq('id', connectionId).select().single();
        if (!error && data) return data as ConnectionRecord;
      } catch (e) {
        // fallback
      }
    }

    return null;
  }

  async getConnectionsForUser(userId: string): Promise<ConnectionRecord[]> {
    const allConns = Array.from(this.memoryConnections.values());
    return allConns.filter(c => c.user_a_id === userId || c.user_b_id === userId);
  }

  async deleteConnection(connectionId: string): Promise<boolean> {
    const deleted = this.memoryConnections.delete(connectionId);
    if (this.isSupabaseActive && this.supabase) {
      try {
        await this.supabase.from('connections').delete().eq('id', connectionId);
      } catch (e) {}
    }
    return deleted;
  }

  async seedData(data: UserProfile[]): Promise<number> {
    let count = 0;
    for (const u of data) {
      this.memoryUsers.set(u.id, u);
      count++;
    }
    return count;
  }
}

export const dbService = new DBService();
