import express, { Express, Request, Response, NextFunction } from "express"
import dotenv from "dotenv"
dotenv.config()

import cors from "cors"
import connectDB from "./config/db"
import routes from "./routes"
import authRoutes from "./routes/authRoutes"
import { authenticate } from "./middlewares/authMiddleware"

connectDB()

const app: Express = express()

app.use(cors())
app.use(express.json())

app.get("/", (req: Request, res: Response) => {
	res.send("Welcome to workmate")
})

app.use("/auth", authRoutes)
app.use("/api", authenticate, routes)

// global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
	console.error(req.method, req.originalUrl)
	console.error("=================")
	console.error("req.query")
	console.error(req.query)
	console.error("=================")
	console.error("req.body")
	console.error(req.body)
	console.error("=================")
	console.error("err")
	console.error(err)

	if (err.response) {
		err.statusCode = err.response.status || 500
		err.message = err.response.data?.error?.message || "Internal Server Error!"
	}

	err.statusCode = err.statusCode || 500
	err.message = err.message || "Internal Server Error!"

	res.status(err.statusCode).json({ message: err.message })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
