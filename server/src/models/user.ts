import mongoose, { Schema, Document } from "mongoose"

export interface UserDocument extends Document {
	name: string
	phone: string
}

const userSchema = new Schema<UserDocument>({
	name: { type: String, required: true, trim: true },
	phone: { type: String, required: true, trim: true, index: true }
}, { versionKey: false })

export const User = mongoose.model<UserDocument>('user', userSchema, 'users')
