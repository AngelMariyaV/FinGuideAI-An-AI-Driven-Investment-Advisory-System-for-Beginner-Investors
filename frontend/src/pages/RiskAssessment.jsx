import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RiskAssessment = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  const questions = [
    {
      text: "What is your primary investment goal?",
      options: [
        { label: "Preserve my money (Low Risk)", points: 2 },
        { label: "Steady growth over time (Medium Risk)", points: 5 },
        { label: "Maximize returns quickly (High Risk)", points: 10 }
      ]
    },
    {
      text: "How would you react if your portfolio lost 20% in one month?",
      options: [
        { label: "Panic and sell everything", points: 0 },
        { label: "Wait it out, do nothing", points: 5 },
        { label: "See it as an opportunity and buy more", points: 10 }
      ]
    },
    {
      text: "When do you plan to withdraw your investments?",
      options: [
        { label: "Within 1-3 years", points: 2 },
        { label: "In 3-7 years", points: 5 },
        { label: "10+ years from now", points: 10 }
      ]
    }
  ];

  const handleAnswer = async (points) => {
    const newScore = score + points;
    
    if (currentQuestion < questions.length - 1) {
      setScore(newScore);
      setCurrentQuestion(currentQuestion + 1);
    } else {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.post('http://127.0.0.1:5000/api/user/risk-assessment', { score: newScore }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setResult(res.data.risk_profile);
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (result) {
    return (
      <div className="flex flex-col items-center justify-center animate-fade-in text-center" style={{ minHeight: '60vh', padding: '40px 24px' }}>
        <h2 className="mb-2">Assessment Complete!</h2>
        <p className="text-muted mb-4">Based on your answers, your risk profile is:</p>
        <h1 style={{ fontSize: '4rem', color: result === 'High' ? 'var(--danger)' : result === 'Medium' ? '#f59e0b' : 'var(--accent)' }} className="mb-4">
          {result} Risk
        </h1>
        <p className="text-muted mb-4" style={{ maxWidth: '400px', lineHeight: '1.6' }}>
          {result === 'Low' && "We recommend safe investments like bonds and highly diversified ETFs."}
          {result === 'Medium' && "A balanced portfolio of 60% stocks (ETFs) and 40% bonds is ideal for you."}
          {result === 'High' && "You can afford higher volatility. Consider a stock-heavy portfolio targeting growth."}
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in flex flex-col items-center px-4" style={{ maxWidth: '600px', width: '100%', margin: '0 auto', paddingTop: '40px' }}>
      <div className="w-full flex justify-between text-sm text-muted mb-4">
        <span>Question {currentQuestion + 1} of {questions.length}</span>
        <span>FinGuide Risk Profiler</span>
      </div>
      
      <div className="glass-panel w-full">
        <h2 className="mb-4" style={{ lineHeight: '1.4' }}>{questions[currentQuestion].text}</h2>
        
        <div className="flex flex-col gap-3">
          {questions[currentQuestion].options.map((opt, idx) => (
            <button 
              key={idx} 
              className="btn btn-secondary text-left justify-start"
              style={{ width: '100%', padding: '16px' }}
              onClick={() => handleAnswer(opt.points)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RiskAssessment;
