import mongoose, { Schema, Document } from 'mongoose';

export interface ICounterDocument extends Document<string> {
  _id: string;
  seq: number;
}

const CounterSchema = new Schema<ICounterDocument>({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const SharedCounterModel = mongoose.model<ICounterDocument>('SharedCounter', CounterSchema);
