const API_BASE_URL = "/api";

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result.split(",")[1];
      resolve({ mimeType: file.type, base64Data: result });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadInvoice(file) {
  const { mimeType, base64Data } = await fileToBase64(file);

  const response = await fetch(`${API_BASE_URL}/expenses/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mimeType, base64Data }),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || "Upload failed");
  }

  return response.json();
}

export async function fetchExpenses() {
  const response = await fetch(`${API_BASE_URL}/expenses`);

  if (!response.ok) {
    throw new Error("Failed to fetch expenses");
  }

  return response.json();
}

export async function deleteExpense(id) {
  const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || "Delete failed");
  }

  return response.json();
}
