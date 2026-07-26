import { getAllProfiles, getProfile } from './profiles.tools';

export class ProfilesResources {
  static async listAllResources() {
    return await getAllProfiles();
  }

  static async getResourceById(id: string) {
    return await getProfile(id);
  }
}
