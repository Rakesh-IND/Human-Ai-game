import os
import random
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from supabase import create_client, Client
from typing import List, Optional

app = FastAPI(title="Human or AI Game API")

url: str = os.environ.get("VITE_SUPABASE_URL")
key: str = os.environ.get("VITE_SUPABASE_ANON_KEY")

def get_supabase() -> Client:
    if not url or not key:
        raise HTTPException(status_code=500, detail="Supabase credentials not configured in environment.")
    return create_client(url, key)

class GuessRequest(BaseModel):
    user_id: str
    content_item_id: str
    player_guess: str

@app.get("/api/play/next")
def get_next_item(user_id: str, supabase: Client = Depends(get_supabase)):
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
    except Exception:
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

@app.post("/api/seed")
def seed_database(supabase: Client = Depends(get_supabase)):
    mock_data = [
        # Text - Human
        {'type': 'text', 'content': 'The quick brown fox jumps over the lazy dog.', 'is_ai': False, 'explanation': 'Classic pangram used for typewriters.', 'difficulty': 'easy'},
        {'type': 'text', 'content': 'Just finished hiking the Appalachian trail. My feet are killing me but the views were worth every blister.', 'is_ai': False, 'explanation': 'A genuine human social media post.', 'difficulty': 'easy'},
        {'type': 'text', 'content': 'I really can\'t stand when people chew loudly on the bus. It\'s like, come on man, have some self-awareness.', 'is_ai': False, 'explanation': 'Colloquial human complaining with slightly imperfect grammar.', 'difficulty': 'medium'},
        {'type': 'text', 'content': 'Omg you guys the new episode was literal trash I\'m crying 😭 why did they do that to my boy', 'is_ai': False, 'explanation': 'Hyperbolic internet slang and emojis characteristic of human fandoms.', 'difficulty': 'medium'},
        {'type': 'text', 'content': 'I\'ve been thinking about the socio-economic impacts of urbanization on rural communities, particularly regarding the flight of youth capital.', 'is_ai': False, 'explanation': 'Human academic phrasing. AI could write this, but the specific phrasing implies a human author.', 'difficulty': 'hard'},
        
        # Text - AI
        {'type': 'text', 'content': 'In the neon-lit streets of Neo-Tokyo, a solitary figure walked amidst the digital rain.', 'is_ai': True, 'explanation': 'Generated by an LLM based on cyberpunk tropes.', 'difficulty': 'easy'},
        {'type': 'text', 'content': 'I think, therefore I am... not a machine, but who can really tell these days when silicon dreams of electric sheep?', 'is_ai': True, 'explanation': 'Highly philosophical but slightly coherent string of tropes, typical of an AI.', 'difficulty': 'medium'},
        {'type': 'text', 'content': 'It is important to consider multiple perspectives when addressing complex issues. On one hand, some argue X; on the other hand, Y presents a compelling case.', 'is_ai': True, 'explanation': 'Classic AI "both-sides" fence-sitting structure.', 'difficulty': 'easy'},
        {'type': 'text', 'content': 'Delving into the multifaceted realm of digital ecosystems, we uncover a tapestry of interconnected paradigms that synergize to optimize holistic outcomes.', 'is_ai': True, 'explanation': 'Overuse of buzzwords ("delving", "tapestry", "synergize") is a strong AI tell.', 'difficulty': 'easy'},
        {'type': 'text', 'content': 'The sun set behind the mountains, casting a golden hue over the tranquil valley below. The birds chirped their final evening song as the world prepared for slumber.', 'is_ai': True, 'explanation': 'Overly flowery and generic descriptive writing common in AI creative generation.', 'difficulty': 'medium'},

        # Code - Human
        {'type': 'code', 'content': 'function factorial(n) { if (n === 0) return 1; return n * factorial(n - 1); }', 'is_ai': False, 'explanation': 'A standard recursive factorial function often found in human tutorials.', 'difficulty': 'medium'},
        {'type': 'code', 'content': 'def reverse_string(s):\n    return s[::-1]', 'is_ai': False, 'explanation': 'Idiomatic Python string reversal, universally written by humans.', 'difficulty': 'easy'},
        {'type': 'code', 'content': '// TODO: fix this later, it breaks if x is null\nconst val = x ? x.value : "unknown";', 'is_ai': False, 'explanation': 'Human code often includes informal comments and "TODOs" acknowledging technical debt.', 'difficulty': 'easy'},
        {'type': 'code', 'content': 'for (let i = 0; i < 10; i++) { console.log(i); } // testing loop', 'is_ai': False, 'explanation': 'Quick, dirty testing code typical of human developers.', 'difficulty': 'easy'},
        {'type': 'code', 'content': 'def process_data(df):\n    # dropnan and reset index\n    return df.dropna().reset_index(drop=True)', 'is_ai': False, 'explanation': 'Standard human pandas data processing snippet.', 'difficulty': 'medium'},

        # Code - AI
        {'type': 'code', 'content': 'const shuffleArray = (array) => { for (let i = array.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [array[i], array[j]] = [array[j], array[i]]; } return array; }', 'is_ai': True, 'explanation': 'A common Fisher-Yates shuffle implementation output by AI.', 'difficulty': 'hard'},
        {'type': 'code', 'content': 'def calculate_fibonacci(n: int) -> int:\n    """\n    Calculates the nth Fibonacci number.\n    \n    Args:\n        n (int): The position in the sequence.\n        \n    Returns:\n        int: The Fibonacci number.\n    """\n    if n <= 0:\n        return 0\n    elif n == 1:\n        return 1\n    else:\n        return calculate_fibonacci(n-1) + calculate_fibonacci(n-2)', 'is_ai': True, 'explanation': 'Over-commented and overly formal docstrings for simple functions are typical of AI.', 'difficulty': 'easy'},
        {'type': 'code', 'content': 'const isEven = (num) => {\n  // Check if the remainder is 0 when divided by 2\n  return num % 2 === 0;\n};', 'is_ai': True, 'explanation': 'Explaining extremely obvious logic ("Check if remainder is 0") is an AI hallmark.', 'difficulty': 'easy'},
        {'type': 'code', 'content': 'import re\ndef extract_emails(text):\n    # Use a regular expression to find all email addresses in the text\n    pattern = r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}"\n    return re.findall(pattern, text)', 'is_ai': True, 'explanation': 'AI often provides a highly standard regex pattern with a comment literally describing what the code does line-by-line.', 'difficulty': 'medium'},
        {'type': 'code', 'content': 'class Animal {\n  constructor(name) {\n    this.name = name;\n  }\n  speak() {\n    console.log(`${this.name} makes a noise.`);\n  }\n}\n\nclass Dog extends Animal {\n  speak() {\n    console.log(`${this.name} barks.`);\n  }\n}', 'is_ai': True, 'explanation': 'Textbook OOP example commonly output by AI when asked to demonstrate inheritance.', 'difficulty': 'medium'}
    ]
    
    # Fetch existing to avoid duplicates
    existing_res = supabase.table('content_items').select('content').execute()
    existing_contents = {row['content'] for row in existing_res.data}
    
    new_data = [item for item in mock_data if item['content'] not in existing_contents]
    
    if new_data:
        supabase.table('content_items').insert(new_data).execute()
        return {"status": f"seeded {len(new_data)} new items"}
        
    return {"status": "already seeded with all available items"}
