import React, { useState, useEffect } from 'react';
import { Search, CloudDownload, ArrowDownToLine, Gamepad2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

export default function App() {
  const [games, setGames] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredGames, setFilteredGames] = useState([]);
  const [recommendedGames, setRecommendedGames] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const ai = new GoogleGenAI({
    apiKey: "AIzaSyCAnCR6bSKjGXJpEke6oxOn9zN1ytYDYio",
  });

  // AI function: send only tags, get recommended tags
 async function Ai(tags) {
  try {
    if (!tags || tags.length === 0) return;

    const prompt = `
      These are the game tags a user searched for: [${tags.join(", ")}].
      Suggest 5-10 additional tags that are most relevant or commonly associated
      with these tags. Return only a JSON array of strings like:
      ["action", "multiplayer", "RPG", "open world"]
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    let text = response?.text || "[]";

    // Strip ```json ... ``` if present
    text = text.replace(/```json|```/g, '').trim();

    let recommendedTags = [];
    try {
      recommendedTags = JSON.parse(text);
    } catch {
      console.warn("Failed to parse AI response, returning empty array");
    }

    // Filter games locally based on recommended tags
    const recGames = games.filter(game =>
      (game.tags || []).some(tag => recommendedTags.includes(tag))
    );
    setRecommendedGames(recGames);

  } catch (error) {
    console.error("AI Error:", error);
  }
}



  // Load games from local backend or fallback
  useEffect(() => {
    fetch("http://localhost:8081/games")
      .then(res => res.json())
      .then(data => {
        setGames(data);
        setFilteredGames(data);
        setIsLoaded(true);
      })
      .catch(err => {
        console.log(err);
        const demoData = [
          { id: 1, name: 'Cyber Quest 2077', views: '2.5M', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=500', tags: ['cyberpunk','futuristic','RPG','story rich'] },
          { id: 2, name: 'Dragon Realm', views: '1.8M', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500', tags: ['fantasy','RPG','adventure'] },
          { id: 3, name: 'Racing Thunder', views: '2.1M', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=500', tags: ['racing','cars','multiplayer'] },
          { id: 4, name: 'Red Dead Redemption 2', views: '22k', image: 'https://images.unsplash.com/photo-1605902711622-cfb43c4437b5?w=500', tags: ['open world','RPG','story rich','western'] }
        ];
        setGames(demoData);
        setFilteredGames(demoData);
        setIsLoaded(true);
      });
  }, []);

  // Filter games by search term and request AI recommendations
  useEffect(() => {
    const results = games.filter(game =>
      game.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredGames(results);

    if (results.length > 0) {
      const searchTags = Array.from(new Set(results.flatMap(game => game.tags || [])));
      Ai(searchTags); // send only tags to AI
    } else {
      setRecommendedGames([]);
    }
  }, [searchTerm, games]);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #000000 100%)', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @keyframes fadeInUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
        .glass-card { background: rgba(255,255,255,0.05); backdrop-filter: blur(20px); border:1px solid rgba(255,255,255,0.1); box-shadow:0 8px 32px rgba(0,0,0,0.5); }
        .search-input { background: rgba(255,255,255,0.08); backdrop-filter: blur(10px); border:2px solid rgba(255,255,255,0.1); color:white; transition: all 0.3s ease; }
        .search-input::placeholder { color: rgba(255,255,255,0.5); }
      `}</style>

      {/* Header */}
      <div style={{ padding:'40px 20px', position:'relative', zIndex:1 }}>
        <div style={{ maxWidth:'1200px', margin:'0 auto', textAlign:'center', marginBottom:'40px' }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:'15px', padding:'20px 40px', background:'rgba(255,255,255,0.05)', borderRadius:'20px', border:'2px solid rgba(255,255,255,0.15)' }}>
            <Gamepad2 size={48} color="white" />
            <h1 style={{ color:'white', fontSize:'2.5rem', fontWeight:'900', margin:0 }}>GAMESTORE</h1>
          </div>
        </div>

        {/* Search */}
        <div style={{ maxWidth:'700px', margin:'0 auto', marginBottom:'20px' }}>
          <div style={{ display:'flex', gap:'10px', padding:'8px', background:'rgba(255,255,255,0.08)', borderRadius:'50px' }}>
            <input type="text" placeholder="Search for amazing games..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="search-input" style={{ flex:1, padding:'15px 25px', border:'none', borderRadius:'50px', fontSize:'1.1rem' }} />
            <button style={{ padding:'15px 30px', background:'linear-gradient(135deg,#ffffff 0%,#e0e0e0 100%)', border:'none', borderRadius:'50px', color:'#000', cursor:'pointer', fontSize:'1rem', fontWeight:'700' }}><Search size={20}/> Search</button>
          </div>
          {searchTerm && <p style={{ color:'rgba(255,255,255,0.8)', textAlign:'center', marginTop:'20px' }}>Found {filteredGames.length} game{filteredGames.length !==1 ? 's':''} for "{searchTerm}"</p>}
        </div>

        {/* Recommended Games */}
        {recommendedGames.length > 0 && (
          <div style={{ marginTop:'40px', textAlign:'center', animation:'fadeInUp 0.6s ease-out' }}>
            <h2 style={{ color:'white', fontSize:'1.5rem', marginBottom:'20px', textShadow:'0 0 20px rgba(255,255,255,0.3)' }}>Recommended Games</h2>
            <div style={{ display:'flex', justifyContent:'center', flexWrap:'wrap', gap:'20px' }}>
              {recommendedGames.map((game, index) => (
                <div key={index} style={{ width:'180px', background:'rgba(255,255,255,0.05)', borderRadius:'15px', padding:'10px', backdropFilter:'blur(10px)' }}>
                  <img src={game.image} alt={game.name} style={{ width:'100%', height:'120px', borderRadius:'10px', objectFit:'cover' }} />
                  <p style={{ color:'white', marginTop:'10px', fontWeight:'600' }}>{game.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Games Grid */}
      <div style={{ padding:'40px 20px', position:'relative', zIndex:1 }}>
        <div style={{ maxWidth:'1400px', margin:'0 auto' }}>
          {filteredGames.length === 0 ? (
            <div style={{ textAlign:'center', padding:'80px 20px' }}>
              <h3 style={{ color:'white', fontSize:'2rem' }}>No games found</h3>
              <p style={{ color:'rgba(255,255,255,0.6)' }}>Try searching with different keywords</p>
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:'25px' }}>
              {filteredGames.map((val,i)=>(
                <div key={i} className="glass-card" style={{ borderRadius:'20px', padding:'15px' }}>
                  <img src={val.image} alt={val.name} style={{ width:"100%", height:"250px", objectFit:"cover", borderRadius:"10px", marginBottom:"15px" }} />
                  <h5 style={{ color:'white', fontWeight:'700', fontSize:'1.1rem', marginBottom:'10px' }}>{val.name}</h5>
                  <div style={{ display:'flex', alignItems:'center', gap:'6px', color:'rgba(255,255,255,0.7)', fontSize:'0.9rem', marginBottom:'15px' }}>
                    <CloudDownload size={16} />
                    <span>{val.views}</span>
                  </div>
                  <button style={{ width:'100%', padding:'12px', background:'rgba(255,255,255,0.1)', border:'2px solid rgba(255,255,255,0.2)', borderRadius:'12px', color:'white', fontWeight:'600', cursor:'pointer' }}>
                    <ArrowDownToLine size={18}/> Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
