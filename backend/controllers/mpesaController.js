import { prisma } from "../lib/prisma.ts";
import { getAccessToken } from "../config/mpesa.js";


export const token = async (req, res) => {
    try {
        const accessToken = await getAccessToken();
        console.log("Access Token:", accessToken);
        return res.status(200).json({ accessToken });
    } catch (error) {
        console.error("Error while fetching access token:", error);
        return res.status(500).json({ error: "Error while fetching access token" });
    }
};



