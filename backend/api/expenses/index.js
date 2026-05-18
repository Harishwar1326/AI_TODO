import { connectToDatabase } from "../_db.js";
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

  if (req.method === "GET") {
    try {
      const expenses = await Expense.find().sort({ createdAt: -1 });
      return res.status(200).json(expenses);
    } catch (err) {
      return res
        .status(500)
        .json({ message: "Failed to fetch expenses", error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const body = await parseJson(req);
      const {
        vendor,
        amount,
        date,
        category,
        currency = "USD",
        rawExtraction = {},
      } = body;
      const expense = await Expense.create({
        vendor,
        amount,
        date: new Date(date),
        category,
        currency,
        rawExtraction,
      });
      return res.status(201).json(expense);
    } catch (err) {
      return res
        .status(500)
        .json({ message: "Failed to save expense", error: err.message });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).end("Method Not Allowed");
}
