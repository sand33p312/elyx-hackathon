import requests # You will need to install this: pip install requests
import json
from dotenv import load_dotenv
import os
import time

# Load environment variables (though we won't use a key directly in the URL)
load_dotenv()

def generate_conversation_for_month(month_number, previous_context):
    """
    Generates a conversation log for a given month using the Gemini API.
    """
    # This is a detailed prompt to guide the LLM.
    system_prompt = f"""
    You are a healthcare simulation assistant for Elyx.
    Your task is to generate a realistic, WhatsApp-style conversation log for Month {month_number} of an 8-month journey.

    ## Member Persona: Rohan Patel
    - **Age/Gender**: 46, Male
    - **Occupation**: Regional Head of Sales (FinTech)
    - **Residence**: Singapore, with frequent travel to UK, US, South Korea, Jakarta.
    - **Goals**: Reduce heart disease risk, enhance cognitive function.
    - **Personality**: Analytical, data-driven, values efficiency, but is time-constrained.
    - **Adherence**: Sticks to plans only ~50% of the time, often requiring plan changes.
    - **Health Status**: Generally not sick, but is managing one chronic condition (e.g., high blood pressure).

    ## Elyx Team (distinct roles)
    - **Ruby**: Concierge/Orchestrator (logistics, scheduling).
    - **Dr. Warren**: Medical Strategist (physician, clinical authority).
    - **Advik**: Performance Scientist (wearable data, sleep, stress).
    - **Carla**: Nutritionist (diet, supplements, CGM data).
    - **Rachel**: PT/Physiotherapist (exercise, mobility).
    - **Neel**: Concierge Lead (strategic reviews, escalations).

    ## Key Constraints & Events
    1.  A full diagnostic blood test must be done every three months (so in Month 3 and Month 6).
    2.  Rohan initiates up to 5 conversations per week on average (curiosity, questions).
    3.  Exercise plans are updated every 2 weeks.
    4.  Rohan travels for business at least 1 week out of every 4.
    5.  When Elyx proposes a plan, Rohan needs changes ~50% of the time due to preferences/logistics.
    6.  Rohan commits 5 hours per week on average to follow his health plan.
    7.  Report communications should be simple text messages, highlighting problem areas or progress on key trackers.

    ## Context from Previous Months
    {previous_context}

    ## Your Task for Month {month_number}
    Generate the conversation log. The dialogue should be natural and reflect the evolving journey.
    When discussing specific data (blood tests, wearable stats), you MUST include a `dataPayload` object in that message.

    ## Output Format
    You must respond with ONLY a valid JSON object that contains a single key, "log", whose value is a JSON array of message objects. Do not include any other text, explanations, or markdown formatting.
    Example format:
    {{
      "log": [
        {{
          "id": 101,
          "timestamp": "2025-03-13T08:30:00Z",
          "sender": "Rohan Patel",
          "message": "First Whoop report. HRV is 42ms. Recovery is 33%. Is that bad?",
          "tags": ["member_query", "data:wearable", "metric:hrv"],
          "dataPayload": {{ "type": "Wearable Daily Summary", "hrv": 42, "recovery_score": 33 }}
        }}
      ]
    }}
    """

    # --- New: Gemini API Call Setup ---
    api_key = os.getenv("OPENAI_API_KEY")
    api_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key={api_key}"

    payload = {
        "contents": [{
            "role": "user",
            "parts": [{"text": system_prompt}]
        }],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.7
        }
    }

    headers = {'Content-Type': 'application/json'}
    max_retries = 3
    retry_delay = 5  # seconds

    for attempt in range(max_retries):
        try:
            response = requests.post(api_url, headers=headers, json=payload)
            response.raise_for_status()  # Raise an exception for bad status codes (4xx or 5xx)
            
            result = response.json()

            # Extract the text content which should be a JSON string
            response_text = result['candidates'][0]['content']['parts'][0]['text']
            
            # Parse the JSON string to get the actual data structure
            json_data = json.loads(response_text)
            
            # The prompt asks for the array to be inside a "log" key
            if "log" in json_data and isinstance(json_data["log"], list):
                return json_data["log"]
            else:
                raise ValueError("JSON response does not contain a 'log' key with a list/array.")

        except (requests.exceptions.RequestException, json.JSONDecodeError, ValueError, KeyError) as e:
            print(f"Error on attempt {attempt + 1} for Month {month_number}: {e}")
            if attempt < max_retries - 1:
                print(f"Retrying in {retry_delay} seconds...")
                time.sleep(retry_delay)
            else:
                print(f"Failed to generate data for Month {month_number} after {max_retries} attempts.")
                return [] # Return an empty list on failure

# --- Main Execution ---
all_conversations = []
conversation_context = "This is the beginning of Rohan's journey with Elyx. Month 1 should focus on onboarding, initial concerns, and data gathering."
message_id_counter = 1

for month in range(1, 9): # Loop for 8 months
    print(f"Generating conversation for Month {month}...")
    monthly_log = generate_conversation_for_month(month, conversation_context)

    if monthly_log:
        # Assign unique IDs to the new messages
        for message in monthly_log:
            message['id'] = message_id_counter
            message_id_counter += 1

        all_conversations.extend(monthly_log)

        # Update context for the next month's generation to ensure continuity
        if len(monthly_log) > 3:
            summary_of_month = " ".join([item['message'] for item in monthly_log[-3:]])
            conversation_context = f"The last month ended with these key discussions: '{summary_of_month}'. Now, in Month {month + 1}, the journey continues."
        print(f"Month {month} generated successfully with {len(monthly_log)} messages.")
    else:
        print(f"Skipping Month {month} due to generation failure.")


# Save the complete log to a file that the frontend will use
output_path = '../elyx-visualizer/public/conversations.json'
try:
    with open(output_path, 'w') as f:
        json.dump(all_conversations, f, indent=2)
    print(f"\nFull 8-month conversation log saved to {output_path}")
except IOError as e:
    print(f"Error writing to file: {e}")
