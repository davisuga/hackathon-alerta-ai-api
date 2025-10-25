import { Message, MessageSchema } from 'src/modules/messages/messages.schema';

export const MongoCollection = {
  message: { name: Message.name, schema: MessageSchema },
};
