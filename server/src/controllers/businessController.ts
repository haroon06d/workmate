import { Request, Response } from "express"
import { Business } from "../models/business"

// Create business
export const createBusiness = async (req: Request, res: Response, next: any) => {
    try {
        const { userId, name, gstNumber, address } = req.body

        const newBusiness = new Business({
            userId,
            name,
            gstNumber,
            address
        })
        await newBusiness.save()

        return res.status(201).json({ message: "Business created successfully" })

    } catch (err: any) {
        next(err)
    }
}


// Get business
export const getBusiness = async (req: Request, res: Response, next: any) => {
    try {
        const { id } = req.params
        if (!id) return res.status(400).json({ error: "Business ID is required" })

        const business = await Business
            .findById(id)
            .lean()
            .exec()

        if (!business) return res.status(404).json({ error: "Business not found" })

        return res.status(200).json({ business })

    } catch (err: any) {
        next(err)
    }
}

// Update business
export const updateBusiness = async (req: Request, res: Response, next: any) => {
    try {
        const { id } = req.params
        const { name, gstNumber, address } = req.body

        if (!id) return res.status(400).json({ error: "Business ID is required" })

        await Business
            .findByIdAndUpdate(
                id,
                { name, gstNumber, address },
                { new: true, select: { _id: 1 } })
            .lean()
            .exec()

        return res.status(200).json({ message: "Business updated successfully" })

    } catch (err: any) {
        next(err)
    }
}

