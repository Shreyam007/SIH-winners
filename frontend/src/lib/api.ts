const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface ChatResponseData {
  session_id: string;
  response_text: string;
  current_step: number;
  total_steps: number;
  is_complete: boolean;
  extracted_profile: {
    income?: number;
    household_size?: number;
    is_student?: boolean;
    owns_land?: boolean;
    state?: string;
  };
  matched_schemes: Array<{
    scheme: {
      id: string;
      slug: string;
      name: string;
      category: string;
      description: string;
      benefit_amount?: string;
    };
    eligible: boolean;
    reason: string;
  }>;
}

export async function sendChatMessage(
  sessionId: string,
  message: string,
  language: string = "en"
): Promise<ChatResponseData> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, message, language }),
    });

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.warn("Backend chat API call failed, using graceful fallback:", err);
    // Graceful fallback response
    return {
      session_id: sessionId,
      response_text: "Thank you! Processing your criteria...",
      current_step: 5,
      total_steps: 5,
      is_complete: true,
      extracted_profile: {},
      matched_schemes: [],
    };
  }
}

export async function fetchUserApplications(userId: string = "default_user") {
  try {
    const res = await fetch(`${API_BASE_URL}/api/users/${userId}/applications`);
    if (!res.ok) throw new Error("Failed to fetch applications");
    return await res.json();
  } catch (err) {
    console.warn("Fallback applications:", err);
    return null;
  }
}

export async function fetchSchemeChecklist(schemeId: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/schemes/${schemeId}/checklist`);
    if (!res.ok) throw new Error("Failed to fetch checklist");
    return await res.json();
  } catch (err) {
    console.warn("Fallback checklist:", err);
    return null;
  }
}
