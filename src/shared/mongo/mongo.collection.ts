import { Message, MessageSchema } from 'src/modules/messages/messages.schema';
import {
  UsersProfiles,
  UsersProfilesSchema,
} from 'src/modules/user/user-profile/user-profile.schema';
import { User, UserSchema } from 'src/modules/user/user.schema';

export const MongoCollection = {
  message: { name: Message.name, schema: MessageSchema },
  user: { name: User.name, schema: UserSchema },
  user_profile: { name: UsersProfiles.name, schema: UsersProfilesSchema },
};
