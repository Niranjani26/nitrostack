import { createProfile, getProfile, getAllProfiles } from './profiles.tools';
import { ProfilesResources } from './profiles.resources';

export class ProfilesModule {
  public static tools = {
    createProfile,
    getProfile,
    getAllProfiles,
  };
  public static resources = ProfilesResources;
}
