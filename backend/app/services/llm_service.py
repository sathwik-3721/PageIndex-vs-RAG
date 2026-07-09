import os
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")

def generate_answer(question: str, context_list: list[dict]) -> tuple[str, float]:
    """
    Generate an answer using the Gemini API based on the retrieved context.
    Returns the answer and the generation latency in ms.
    """
    if not API_KEY:
        return "Error: GEMINI_API_KEY not found in .env", 0.0
        
    start_time = time.time()
    try:
        client = genai.Client(api_key=API_KEY)
        
        context_text = ""
        for i, ctx in enumerate(context_list):
            source_type = ctx.get("source_type", "unknown")
            page_num = ctx.get("page_number", "?")
            context_text += f"\n--- Context {i+1} ({source_type}, Page {page_num}) ---\n"
            context_text += ctx["text"] + "\n"

        prompt = f"""You are an assistant answering questions based strictly on the provided context.
If the answer cannot be found in the context, say "I don't know based on the provided context."
Always cite the source using the page number and context number, for example: [Page 3].

Context:
{context_text}

Question: {question}
Answer:"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
        )
        answer = response.text
    except Exception as e:
        answer = f"Error generating answer: {e}"
        
    latency = (time.time() - start_time) * 1000
    return answer, latency


