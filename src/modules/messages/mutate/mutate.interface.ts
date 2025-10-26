import { Types } from 'mongoose';
import { MessageProvider, MessageStatus } from '../messages.enum';

export interface IMutateMessageCreate {
  user: Types.ObjectId;
  provider: MessageProvider;
  status: MessageStatus;
  phone: string;
  message: {
    id: string;
    type: string;
    body?: string;
    timestamp: string;
    media?: {
      url: string;
      mimeType: string;
    };
  };
  contact?: {
    name: string;
    wa_id: string;
  };
  metadata?: {
    phone_number_id: string;
    display_phone_number: string;
  };
  webhook?: any;
}
