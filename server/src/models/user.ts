import mongoose, { Schema, Document } from "mongoose"

export interface UserDocument extends Document {
	name: string
	phone: number
}

const userSchema = new Schema<UserDocument>({
	name: { type: String, required: true },
	phone: { type: Number, required: true }
}, { versionKey: false })

export const User = mongoose.model<UserDocument>('user', userSchema, 'users')
