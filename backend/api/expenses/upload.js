import { connectToDatabase } from "../_db.js";
import { extractExpenseDataFromImage } from "../../src/services/genaiService.js";
import { Expense } from "../../src/models/Expense.js";

function parseJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  await connectToDatabase();

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end("Method Not Allowed");
  }

  try {
    const body = await parseJson(req);
    const { mimeType, base64Data } = body;
    if (!mimeType || !base64Data)
      return res
        .status(400)
        .json({ message: "mimeType and base64Data required" });

    const extracted = await extractExpenseDataFromImage({
      mimeType,
      base64Data,
    });

    const expense = await Expense.create({
      vendor: extracted.vendor,
      amount: extracted.amount,
      date: new Date(extracted.date),
      category: extracted.category,
      currency: extracted.currency,
      rawExtraction: extracted.rawExtraction,
    });

    return res.status(201).json(expense);
  } catch (err) {
    console.error("Upload error:", err);
    return res
      .status(500)
      .json({ message: "Failed to process invoice image", error: err.message });
  }
}
