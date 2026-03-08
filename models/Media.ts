import mongoose, { Schema, Document } from 'mongoose';

export interface IMedia extends Document {
  filename: string;
  contentType: string;
  size: number;
  uploadDate: Date;
  gridFsId: mongoose.Types.ObjectId;
  type: 'image' | 'video';
}

const MediaSchema: Schema = new Schema({
  filename: { type: String, required: true },
  contentType: { type: String, required: true },
  size: { type: Number, required: true },
  uploadDate: { type: Date, default: Date.now },
  gridFsId: { type: Schema.Types.ObjectId, required: true },
  type: { type: String, enum: ['image', 'video'], required: true },
});

export default mongoose.models.Media || mongoose.model<IMedia>('Media', MediaSchema);
