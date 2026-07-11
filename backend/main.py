import os
import random
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
from dotenv import load_dotenv
from typing import List, Optional

load_dotenv()

app = FastAPI(title="Human or AI Game API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

def get_supabase() -> Client:
    if not url or not key:
        raise HTTPException(status_code=500, detail="Supabase credentials not configured in environment.")
    return create_client(url, key)

class GuessRequest(BaseModel):
    user_id: str
    content_item_id: str
    player_guess: str # 'human' or 'ai'

@app.get("/api/play/next")
def get_next_item(user_id: str, supabase: Client = Depends(get_supabase)):
    # Fetch an item that the user hasn't answered yet
    rounds_res = supabase.table('rounds_played').select('content_item_id').eq('user_id', user_id).execute()
    played_ids = [r['content_item_id'] for r in rounds_res.data]
    
    items_res = supabase.table('content_items').select('*').execute()
    unplayed_items = [item for item in items_res.data if item['id'] not in played_ids]
    
    if not unplayed_items:
        raise HTTPException(status_code=404, detail="No more items to play")
        
    next_item = random.choice(unplayed_items)
    
    return {
        "id": next_item["id"],
        "type": next_item["type"],
        "content": next_item["content"],
        "difficulty": next_item["difficulty"]
    }

@app.post("/api/play/guess")
def submit_guess(req: GuessRequest, supabase: Client = Depends(get_supabase)):
    if req.player_guess not in ['human', 'ai']:
        raise HTTPException(status_code=400, detail="Invalid guess")
        
    item_res = supabase.table('content_items').select('*').eq('id', req.content_item_id).execute()
    if not item_res.data:
        raise HTTPException(status_code=404, detail="Content item not found")
        
    item = item_res.data[0]
    expected_guess = 'ai' if item['is_ai'] else 'human'
    was_correct = (req.player_guess == expected_guess)
    
    try:
        supabase.table('rounds_played').insert({
            'user_id': req.user_id,
            'content_item_id': req.content_item_id,
            'player_guess': req.player_guess,
            'was_correct': was_correct
        }).execute()
    except Exception as e:
        # Ignore double insertions or handle properly
        pass
        
    return {
        "was_correct": was_correct,
        "correct_answer": expected_guess,
        "explanation": item['explanation']
    }

@app.get("/api/leaderboard")
def get_leaderboard(supabase: Client = Depends(get_supabase)):
    rounds_res = supabase.table('rounds_played').select('user_id, was_correct').execute()
    profiles_res = supabase.table('profiles').select('id, display_name').execute()
    
    profiles = {p['id']: p['display_name'] for p in profiles_res.data}
    
    stats = {}
    for r in rounds_res.data:
        uid = r['user_id']
        if uid not in stats:
            stats[uid] = {"played": 0, "correct": 0, "display_name": profiles.get(uid, "Unknown")}
        stats[uid]['played'] += 1
        if r['was_correct']:
            stats[uid]['correct'] += 1
            
    leaderboard = []
    for uid, data in stats.items():
        data['accuracy'] = round((data['correct'] / data['played']) * 100, 1) if data['played'] > 0 else 0
        leaderboard.append(data)
        
    leaderboard.sort(key=lambda x: (x['correct'], x['accuracy']), reverse=True)
    return leaderboard[:50]
