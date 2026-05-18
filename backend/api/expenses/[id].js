import { connectToDatabase } from "../_db.js";
import { Expense } from "../../src/models/Expense.js";

export default async function handler(req, res) {
  await connectToDatabase();
  const {
    query: { id },
    method,
  } = req;

  if (method === "DELETE") {
    try {
      const deleted = await Expense.findByIdAndDelete(id);
      if (!deleted)
        return res.status(404).json({ message: "Expense not found" });
      return res.status(200).json({ message: "Deleted", id });
    } catch (err) {
      return res
        .status(500)
        .json({ message: "Failed to delete expense", error: err.message });
    }
  }

  res.setHeader("Allow", "DELETE");
  return res.status(405).end("Method Not Allowed");
}
