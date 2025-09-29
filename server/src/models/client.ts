import mongoose, { Schema, Document, Types } from "mongoose"

export interface ClientDocument extends Document {
    businessId: Types.ObjectId
    name: string
    phone: string
}

const clientSchema = new Schema<ClientDocument>(
    {
        businessId: { type: Schema.Types.ObjectId, ref: "business", required: true },
        name: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true, index: true },
    },
    { versionKey: false }
)

export const Client = mongoose.model<ClientDocument>("client", clientSchema, "clients")
