import os
import json
import httpx
from typing import Dict, Any, List
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = "AIzaSyDa9TANzTvSQhfJ9wyEE8nChFyEbT_5Fs4"
TAVILY_API_KEY = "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"

class TavilySearchTool:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.url = "https://api.tavily.com/search"

    async def search(self, query: str) -> str:
        if not self.api_key:
            return "Tavily API key not found. Cannot perform search."
        
        payload = {
            "api_key": self.api_key,
            "query": query,
            "search_depth": "advanced",
            "include_answer": True,
            "max_results": 5
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(self.url, json=payload, timeout=15.0)
                response.raise_for_status()
                data = response.json()
                return data.get("answer") or json.dumps(data.get("results", []))
            except Exception as e:
                return f"Search failed: {str(e)}"

class GeminiAdapter:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={self.api_key}"
        
    async def generate_response(self, system_prompt: str, messages: List[Dict[str, str]]) -> str:
        if not self.api_key or "PASTE_YOUR_FREE_GEMINI" in self.api_key:
            return json.dumps({"error": "Gemini API key not found. Get one from Google AI Studio."})

        # Map messages
        contents = []
        for msg in messages:
            role = "model" if msg["role"] == "assistant" else "user"
            contents.append({
                "role": role,
                "parts": [{"text": msg["content"]}]
            })
            
        payload = {
            "system_instruction": {
                "parts": {"text": system_prompt}
            },
            "contents": contents,
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 4000
            }
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(self.url, json=payload, timeout=60.0)
                response.raise_for_status()
                data = response.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]
            except Exception as e:
                print(f"Gemini API Error: {e}")
                return json.dumps({"error": f"Gemini API failed: {str(e)}"})

async def plan_trip(destination: str, days: int, budget: float, interests: List[str]) -> Dict[str, Any]:
    import asyncio
    # Simulate some AI generation delay
    await asyncio.sleep(2)
    
    daily_budget = budget / max(days, 1)
    
    days_data = []
    for day in range(1, days + 1):
        days_data.append({
            "day": day,
            "title": f"Discover {destination} - Day {day}",
            "activities": [
                {
                    "name": f"Morning: Explore {' and '.join(interests[:2]) if interests else 'local sites'}",
                    "icon": "🌅",
                    "note": "Start the day early to beat the crowds.",
                    "cost": round(daily_budget * 0.15)
                },
                {
                    "name": "Lunch & Afternoon Activity",
                    "icon": "🥘",
                    "note": f"Enjoy the specialty cuisines of {destination}.",
                    "cost": round(daily_budget * 0.3)
                },
                {
                    "name": "Evening Relaxation",
                    "icon": "🌙",
                    "note": "Unwind and take in the local sunset vibes.",
                    "cost": round(daily_budget * 0.35)
                }
            ]
        })
        
    return {
        "title": f"{days} Days in {destination}",
        "summary": f"Your generated itinerary tailored around {', '.join(interests) if interests else 'your preferences'}.",
        "destination": destination,
        "duration_days": days,
        "estimated_budget": budget,
        "totalBudget": budget,
        "transport": round(budget * 0.2),
        "accommodation": round(budget * 0.3),
        "food": round(budget * 0.5),
        "tips": "Book early! Walk or take local transit whenever possible to save on transport costs.",
        "days": days_data
    }
