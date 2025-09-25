import { Request, Response } from "express"
import { User } from "../models/user"

export const createUser = async (req: Request, res: Response, next: any) => {
    try {
        const { name, phone } = req.body
        const newUser = new User({ name, phone })
        await newUser.save()

        return res.status(201).json({ message: "User created successfully" })

	} catch (err: any) {
		next(err)
	}
}
