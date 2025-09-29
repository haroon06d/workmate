import mongoose, { Schema, Document, Types } from "mongoose"

export interface BusinessDocument extends Document {
    userId: Types.ObjectId
    name: string
    gstNumber?: string
    address: string
    createdAt: Date
    updatedAt: Date
}

const businessSchema = new Schema<BusinessDocument>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "user", required: true, index: true },
        name: { type: String, required: true, trim: true },
        gstNumber: { type: String, trim: true },
        address: { type: String, trim: true }
    },
    { timestamps: true, versionKey: false }
)

export const Business = mongoose.model<BusinessDocument>("business", businessSchema, "businesses")
