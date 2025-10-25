import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { MongoSchemaDefault } from 'src/shared/mongo/mongo.schema';

@Schema({
  collection: 'users',
  versionKey: false,
  ...MongoSchemaDefault,
})
export class User extends Document {
  @Prop({ required: false })
  name: string;

  @Prop({ required: true, unique: true })
  phone: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ phone: 1 }, { unique: true });
