// File: src/lib/chatbot.ts

export async function askMedicalBot(message: string): Promise<string> {
  const API_URL = 'http://127.0.0.1:8000/api/chat';

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Server connection failed.');
  }

  const data = await response.json();
  return data.reply; // Returns the exact string text back to Chatbot.tsx component state
}