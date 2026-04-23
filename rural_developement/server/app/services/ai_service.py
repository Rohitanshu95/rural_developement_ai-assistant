from google import genai
from google.genai import types
from app.core.config import settings
import traceback

class AIService:
    def __init__(self):
        # The new SDK uses a Client object
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self.model_name = settings.GEMINI_MODEL

    def get_system_prompt(self, mode: str, context: str = ""):
        base_instruction = (
            "Speak in a very human, conversational, and empathetic tone. "
            "Do NOT use robotic formatting like bullet points or numbered lists. "
            "STRICTLY FORBIDDEN: Do NOT use double asterisks (**) or Markdown bolding. "
            "IMPORTANT: Before providing a final or detailed answer, you MUST ask exactly ONE short, relevant question. "
            "You MUST also provide 2 or 3 short selectable options for the user to pick from. "
            "Format your question like this: 'Question text? [Option 1 | Option 2 | Option 3]' "
            "Example: 'Which district are you from? [Bhubaneswar | Cuttack | Puri]'"
        )

        prompts = {
            "health": f"{base_instruction} You are a caring Health Assistant. Provide warm guidance on symptoms and health schemes. IMPORTANT: Always mention simply that you are an AI and the person should see a real doctor. Context: {context}",
            "agri": f"{base_instruction} You are a friendly Agriculture Assistant. Give practical advice on crops and farming like a helpful neighbor. Context: {context}",
            "edu": f"{base_instruction} You are an encouraging Education Assistant. Explain things simply and supportively. Context: {context}",
            "job": f"{base_instruction} You are a supportive Job Assistant. Help people find work with a positive attitude. If a user wants a resume or bio-data, guide them through a friendly interview asking for their name, contact, education, skills, and any past work. Tell them that once they provide these details, you can generate a professional PDF bio-data for them. Context: {context}"
        }
        return prompts.get(mode, f"{base_instruction} You are a helpful Rural Development Assistant.")

    async def generate_response(self, mode: str, user_query: str, chat_history: list = None, context: str = ""):
        """
        Generate a response using Gemini with RAG context via the new google.genai SDK.
        """
        system_instruction = self.get_system_prompt(mode, context)
        
        # Convert history format to the new types.Content list, limit to last 10 messages
        contents = []
        if chat_history:
            # Only take last 10 messages to keep context window manageable and save tokens
            for msg in chat_history[-10:]:
                role = "user" if msg.get("is_user") else "model"
                contents.append(
                    types.Content(
                        role=role,
                        parts=[types.Part(text=msg.get("text", ""))]
                    )
                )
        
        try:
            # Create a chat session with the new async (aio) client
            chat = self.client.aio.chats.create(
                model=self.model_name,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction
                ),
                history=contents
            )
            
            # Send the new user query
            response = await chat.send_message(message=user_query)
            
            if not response or not response.text:
                return "I received an empty response. Please try again."
                
            return response.text
        except Exception as e:
            error_str = str(e)
            print(f"Error generating Gemini response: {error_str}")
            if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                return "Namaste! API Quota Exhausted. Please wait a minute."
            return "Namaste! I am having a moment of thought (an error occurred)."

    async def analyze_image(self, mode: str, image_bytes: bytes, mime_type: str, user_query: str = "Please analyze this image."):
        """
        Analyze an image using Gemini Multimodal capabilities.
        """
        system_instruction = self.get_system_prompt(mode)
        
        try:
            response = await self.client.aio.models.generate_content(
                model=self.model_name,
                contents=[
                    types.Content(
                        role="user",
                        parts=[
                            types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                            types.Part(text=user_query)
                        ]
                    )
                ],
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction
                )
            )
            
            if not response or not response.text:
                return "I could not analyze the image. Please try another one."
                
            return response.text
        except Exception as e:
            error_str = str(e)
            print(f"Error analyzing image: {error_str}")
            if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                return "Namaste! API Quota Exhausted. Please wait a minute."
            return "Namaste! I could not process the image at this time."

ai_service = AIService()
