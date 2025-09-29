import mongoose, { Schema, Document, Types } from "mongoose"

export type WorkStatus = "pending" | "completed" | "cancelled" | "rework"

export interface WorkDocument extends Document {
    businessId: Types.ObjectId
    clientId: Types.ObjectId
    description: string
    status: WorkStatus
    estimatedPayment: number
    createdAt: Date
    updatedAt: Date
}

const workSchema = new Schema<WorkDocument>(
    {
        businessId: { type: Schema.Types.ObjectId, ref: "business", required: true },
        clientId: { type: Schema.Types.ObjectId, ref: "client", required: true, index: true },
        description: { type: String, trim: true },
        status: { type: String, enum: ["pending", "completed", "cancelled", "rework"], default: "pending", index: true },
        estimatedPayment: { type: Number, required: true }
    },
    { timestamps: true, versionKey: false }
)

export const Work = mongoose.model<WorkDocument>("work", workSchema, "works")
