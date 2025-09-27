import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"

export const authenticate = (req: Request & { userId?: string }, res: Response, next: NextFunction) => {

    const authHeader = req.headers.authorization
    if (!authHeader) {
        return res.status(401).json({ error: "Not authorized" })
    }

    const token = authHeader.split(" ")[1]
    if (!token) {
        return res.status(401).json({ error: "Not authorized" })
    }

    const secret = process.env.JWT_SECRET
    if (!secret) {
        return res.status(500).json({ error: "Server secret not set" })
    }

    try {
        const decoded = jwt.verify(token, secret) as { id?: string }
        if (!decoded.id) {
            return res.status(401).json({ error: "Invalid token" })
        }

        req.userId = decoded.id
        next()

    } catch {
        return res.status(401).json({ error: "Invalid token" })
    }
}
