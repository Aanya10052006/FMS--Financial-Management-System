import { useMemo, useState } from 'react';
import { useAppState } from '../context/AppContext.jsx';
import { nowTime } from '../utils/index.js';

const quickPrompts = [
  'How should I invest my savings?',
  'Am I saving enough based on my income?',
  'Where should I invest for retirement?',
  'Suggest an emergency fund plan',
  'Explain my AI predicted segment',
  'How to improve my health score quickly?'
];

export default function AdvisorPage() {
  const { profileComplete, chatHistory, sendChat, setChatHistory } = useAppState();
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);

  const rendered = useMemo(
    () =>
      chatHistory.map((msg, index) => ({
        id: `${msg.time}-${index}`,
        role: msg.role,
        content: msg.content,
        time: new Date(msg.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      })),
    [chatHistory]
  );

  const ask = async (text) => {
    const value = String(text || '').trim();
    if (!value || busy) return;

    setBusy(true);
    await sendChat(value);
    setBusy(false);
    setQuestion('');
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>AI Advisor Chat</h1>
          <p>{profileComplete ? 'Interact with the FinWise Assistant for personalized advice' : 'Set up profile for best answers'}</p>
        </div>
        <div className="page-head-actions">
           <button className="btn" onClick={() => setChatHistory([])}>
            🧹 Clear Chat
          </button>
        </div>
      </div>

      {!profileComplete && (
        <div className="banner warning">
           <span>⚠️</span>
           <span>Your profile is incomplete. Advice may be generic. Complete it for personalized results!</span>
        </div>
      )}

      <div className="card" style={{ padding: '24px 20px' }}>
        <div className="chips" style={{ marginBottom: 16 }}>
          {quickPrompts.map((prompt) => (
            <button key={prompt} className="chip" type="button" onClick={() => ask(prompt)}>
              {prompt}
            </button>
          ))}
        </div>

        <div className="chat-box" style={{ height: 400 }}>
          {rendered.length === 0 && (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--muted)' }}>
               <div style={{ fontSize: 32, marginBottom: 12 }}>👋</div>
               <h3>Welcome to AI Advisor</h3>
               <p style={{ fontSize: 13, marginTop: 4 }}>Start a conversation to get financial metrics breakdown.</p>
            </div>
          )}
          
          {rendered.map((msg) => (
            <div key={msg.id} className={`msg ${msg.role}`}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                 <div className="avatar" style={{ 
                    width: 28, height: 28, fontSize: 12, 
                    background: msg.role === 'user' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)' 
                 }}>
                   {msg.role === 'user' ? 'U' : 'AI'}
                 </div>
                 <div style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div className="bubble">{msg.content}</div>
                    <small>{msg.time || nowTime()}</small>
                 </div>
              </div>
            </div>
          ))}
          {busy && (
             <div className="msg ai">
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                 <div className="avatar" style={{ width: 28, height: 28, fontSize: 12, background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>AI</div>
                 <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div className="bubble animate-pulse" style={{ padding: '8px 16px' }}>Thinking...</div>
                 </div>
               </div>
             </div>
          )}
        </div>

        <div className="chat-input-row" style={{ marginTop: 10 }}>
          <textarea
             style={{ minHeight: 60, padding: '12px 16px', borderRadius: 14 }}
             value={question}
             onKeyDown={(e) => {
               if(e.key === 'Enter' && !e.shiftKey) { 
                 e.preventDefault(); 
                 ask(question); 
               }
             }}
             onChange={(event) => setQuestion(event.target.value)}
             placeholder="Ask about savings, investing, emergency fund, or your AI segment details... (Press Enter to send)"
          />
          <button className="btn primary" style={{ alignSelf: 'stretch', borderRadius: 14, padding: '0 24px', flexShrink: 0 }} onClick={() => ask(question)} disabled={busy || !question.trim()}>
            {busy ? '... ' : 'Send 🚀'}
          </button>
        </div>
      </div>
    </div>
  );
}
