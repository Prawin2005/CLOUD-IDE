import React, { useState } from 'react';
import { Check, CreditCard } from 'lucide-react';
import axios from 'axios';

const Subscription = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const currentPlanName = user.isPro ? (user.plan || 'Pro') : 'Free';

  const handleRazorpay = async (plan) => {
    setLoading(true);
    try {
      const amount = plan === 'Pro' ? 190000 : plan === 'Enterprise' ? 490000 : 0;

      const options = {
        key: "rzp_test_SySnHF6RcD9Zwg",
        amount: amount,
        currency: "INR",
        name: `Cloud IDE ${plan}`,
        description: plan === 'Pro' ? "Unlock 10 Languages & AI Assistant" : "Ultimate scaling & priority AI assistance",
        handler: async function (response) {
          const updatedUser = JSON.parse(localStorage.getItem('user') || '{}');
          updatedUser.isPro = true;
          updatedUser.plan = plan;
          
          try {
            const res = await axios.post('http://localhost:5001/api/auth/update-plan', {
              email: updatedUser.email,
              plan: plan.toLowerCase()
            });
            if (res.data && res.data.user) {
              localStorage.setItem('token', res.data.token);
              localStorage.setItem('user', JSON.stringify({ ...res.data.user, isPro: true }));
            } else {
              localStorage.setItem('user', JSON.stringify(updatedUser));
            }
          } catch (err) {
            console.error('Failed to sync plan upgrade to backend database:', err);
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }

          // Trigger custom hook update
          window.dispatchEvent(new Event('user-update'));

          setMessage(`Payment Successful! Activated ${plan} plan.`);
          setTimeout(() => window.location.reload(), 2000);
        },
        prefill: {
          name: user.username || "Developer Name",
          email: user.email || "dev@example.com",
        },
        theme: {
          color: "#2563eb",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setMessage('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    {
      name: 'Free',
      price: '₹0',
      description: 'Perfect for learning and hobbies.',
      features: ['3 Languages (Python, JS, C++)', 'Standard Speed', 'Public Projects Only', 'Basic AI Proctoring'],
      buttonText: 'Current Plan',
    },
    {
      name: 'Pro',
      price: '₹1,900',
      description: 'Ideal for professionals and serious developers.',
      features: ['All 10 Languages', 'High-speed Container Execution', 'AI Code Assistant', 'AI Structured Reviews', 'Private Projects'],
      buttonText: 'Upgrade to Pro',
    },
    {
      name: 'Enterprise',
      price: '₹4,900',
      description: 'For power users and scaling teams.',
      features: ['All 10 Languages + Custom environments', 'Dynamic Docker Sandbox scaling', 'Priority AI Response Speeds', 'Advanced Plagiarism forensics', '24/7 Priority support'],
      buttonText: 'Upgrade to Enterprise',
    }
  ];

  return (
    <div className="p-8 md:p-12 text-themeText h-full overflow-y-auto custom-scrollbar transition-colors">
      <div className="max-w-5xl mx-auto text-center mb-12 animate-float" style={{ animationDuration: '8s' }}>
        <h1 className="text-4xl font-extrabold text-gradient mb-4">
          Choose Your Workspace Plan
        </h1>
        <p className="text-themeTextSecondary max-w-lg mx-auto text-sm leading-relaxed">
          Unlock sandboxed code environments, instant AI code review grades, and automated forensic plagiarism scanning.
        </p>
        {message && (
          <div className="mt-6 p-4 max-w-md mx-auto bg-themeAccentEmerald/10 border border-themeAccentEmerald/20 text-themeAccentEmerald rounded-xl shadow-lg">
            {message}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
        {plans.map((plan) => {
          const isCurrent = currentPlanName.toLowerCase() === plan.name.toLowerCase();

          return (
            <div
              key={plan.name}
              className={`glass-card p-6 md:p-8 border-2 relative flex flex-col justify-between transition-all duration-300 hover:scale-[1.02] ${isCurrent
                ? 'border-themeAccentEmerald/50 bg-themeAccentEmerald/5 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                : plan.name === 'Pro'
                  ? 'border-themeAccentBlue/45 bg-themeAccentBlue/5'
                  : 'border-themeBorder bg-themeInput/25'
                }`}
            >
              {/* Badges */}
              {isCurrent && (
                <div className="absolute top-0 right-0 bg-themeAccentEmerald text-white text-[10px] font-bold px-3.5 py-1 rounded-bl-lg uppercase tracking-wider shadow">
                  Active
                </div>
              )}
              {!isCurrent && plan.name === 'Pro' && (
                <div className="absolute top-0 right-0 bg-themeAccentBlue text-white text-[10px] font-bold px-3.5 py-1 rounded-bl-lg uppercase tracking-wider shadow">
                  Popular
                </div>
              )}
              {!isCurrent && plan.name === 'Enterprise' && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-themeAccentPurple to-themeAccentBlue text-white text-[10px] font-bold px-3.5 py-1 rounded-bl-lg uppercase tracking-wider shadow">
                  Ultimate
                </div>
              )}

              <div>
                <h2 className="text-xl font-bold mb-1.5">{plan.name}</h2>
                <p className="text-xs text-themeTextSecondary mb-5 leading-normal">{plan.description}</p>
                <div className="flex items-baseline gap-1 mb-6 border-b border-themeBorder pb-4">
                  <span className="text-3xl font-black">{plan.price}</span>
                  <span className="text-themeTextSecondary text-xs">/month</span>
                </div>
                <ul className="space-y-3.5 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2.5 text-xs text-themeText leading-normal">
                      <Check size={14} className="text-themeAccentEmerald mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => plan.name !== 'Free' && handleRazorpay(plan.name)}
                disabled={loading || isCurrent || plan.name === 'Free'}
                className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 text-xs uppercase tracking-wider transition-all hover:scale-[1.01] active:scale-95 ${isCurrent
                  ? 'bg-themeAccentEmerald/10 text-themeAccentEmerald border border-themeAccentEmerald/30 cursor-default shadow-none hover:scale-100 active:scale-100'
                  : plan.name === 'Free'
                    ? 'bg-themeInput/40 text-themeTextSecondary/40 border border-themeBorder cursor-default shadow-none hover:scale-100 active:scale-100'
                    : plan.name === 'Pro'
                      ? 'btn-gradient text-white'
                      : 'bg-gradient-to-r from-themeAccentPurple to-themeAccentBlue hover:brightness-110 text-white shadow'
                  }`}
              >
                {!isCurrent && plan.name !== 'Free' && <CreditCard size={14} />}
                {loading ? 'Processing...' : isCurrent ? 'Active Plan' : plan.buttonText}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Subscription;
