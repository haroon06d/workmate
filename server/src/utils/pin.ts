import crypto from "crypto"

export const generatePinFromPhone = (phone: string, secret: string): string => {
    const hmac = crypto.createHmac("sha256", secret)
        .update(phone)
        .digest("hex")
    const slice = hmac.slice(0, 8)
    const num = parseInt(slice, 16) % 10000
    return String(num).padStart(4, "0")
}
