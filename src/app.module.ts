import { ProfilesModule } from './modules/profiles/profiles.module';
import { MatchingModule } from './modules/matching/matching.module';
import { ConnectionsModule } from './modules/connections/connections.module';
import { DBModule } from './modules/db/db.module';

export class AppModule {
  public static profiles = ProfilesModule;
  public static matching = MatchingModule;
  public static connections = ConnectionsModule;
  public static db = DBModule;

  public static getAllTools() {
    return {
      ...ProfilesModule.tools,
      ...MatchingModule.tools,
      ...ConnectionsModule.tools,
    };
  }
}
