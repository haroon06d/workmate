import { Request, Response } from "express"
import { Client } from "../models/client"
import { Work } from "../models/work"
import { Types } from "mongoose"

// Check client
export const checkClient = async (req: Request, res: Response, next: any) => {
    try {
        const { businessId, phone } = req.body

        const client = await Client.findOne({ businessId, phone })

        if (!client) {
            return res.status(404).json({ message: "Client not found" })
        }

        return res.status(200).json({ client })

    } catch (err: any) {
        next(err)
    }
}

// Create work
export const createWork = async (req: Request, res: Response, next: any) => {
    try {
        const { businessId, clientId, name, phone, description, estimatedPayment, status } = req.body

        if (!businessId || (!clientId && (!name || !phone)) || !description || estimatedPayment === undefined) {
            return res.status(400).json({ error: "Missing required fields" })
        }

        let finalClientId = clientId

        if (!clientId) {
            const client = new Client({ businessId, name, phone })
            await client.save()
            finalClientId = client._id
        }

        const newWork = new Work({
            businessId,
            clientId: finalClientId,
            description,
            estimatedPayment,
            status
        })

        await newWork.save()

        return res.status(201).json({ message: "Work created successfully" })

    } catch (err: any) {
        next(err)
    }
}