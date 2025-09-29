import mongoose, { Schema, Document, Types } from "mongoose"

export interface PaymentDocument extends Document {
    workId: Types.ObjectId
    amount: number
    date: Date
}

const paymentSchema = new Schema<PaymentDocument>(
    {
        workId: { type: Schema.Types.ObjectId, ref: "work", required: true, index: true },
        amount: { type: Number, required: true },
        date: { type: Date, default: Date.now }
    },
    { versionKey: false }
)

export const Payment = mongoose.model<PaymentDocument>("payment", paymentSchema, "payments")
