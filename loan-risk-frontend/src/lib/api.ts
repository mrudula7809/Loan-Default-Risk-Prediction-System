const API_URL = "http://127.0.0.1:8000";

export async function predictRisk(payload: any) {
  console.log("Calling:", `${API_URL}/predict`);
  console.log("Payload:", payload);

  const response = await fetch(`${API_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  console.log("Response status:", response.status);

  const data = await response.json();
  console.log("Response data:", data);

  return data;
}