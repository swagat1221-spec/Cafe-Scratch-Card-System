import React, { useState } from 'react';
import { api } from '../lib/api';
import { motion } from 'motion/react';
import { ScratchCard } from './ScratchCard';
import { Coffee, MapPin, Phone, User, Clock, Check } from 'lucide-react';

export const CustomerForm: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', phone: '', cityArea: '' });
  const [status, setStatus] = useState<'idle' | 'checking' | 'ready' | 'cooldown' | 'scratched' | 'error'>('idle');
  const [cooldownTime, setCooldownTime] = useState<string | null>(null);
  const [winOffer, setWinOffer] = useState<{ title: string; description: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const normalizePhone = (phone: string) => phone.replace(/\D/g, '');

  const checkEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('checking');
    const phone = normalizePhone(formData.phone);

    try {
      const userData = await api.customers.get(phone).catch(() => null);

      if (userData && userData.lastScratchAt) {
        // Handle both ISO string and Firebase Timestamp
        const lastScratchDate = userData.lastScratchAt.toDate 
          ? userData.lastScratchAt.toDate() 
          : new Date(userData.lastScratchAt);
          
        const now = new Date();
        const diff = now.getTime() - lastScratchDate.getTime();
        const twentyFourHours = 24 * 60 * 60 * 1000;

        if (diff < twentyFourHours) {
          const waitTime = new Date(lastScratchDate.getTime() + twentyFourHours);
          setCooldownTime(waitTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          setStatus('cooldown');
          return;
        }
      }

      // Pick an offer
      const activeOffers = await api.offers.list().then(list => list.filter((o: any) => o.isActive));

      if (activeOffers.length === 0) {
        setWinOffer({ title: "Better Luck Next Time!", description: "Keep brewing with us." });
      } else {
        const totalWeight = activeOffers.reduce((acc: number, curr: any) => acc + curr.probability, 0);
        let random = Math.random() * totalWeight;
        const selected = activeOffers.find((o: any) => {
          random -= o.probability;
          return random <= 0;
        }) || activeOffers[0];
        setWinOffer({ title: selected.title, description: selected.description || "Valid for today only!" });
      }

      setStatus('ready');
    } catch (error) {
      console.error(error);
      setStatus('error');
      setErrorMsg("Something went wrong. Please try again.");
    }
  };

  const handleScratchComplete = async () => {
    const phone = normalizePhone(formData.phone);
    try {
      await api.customers.upsert({
        id: phone,
        name: formData.name,
        cityArea: formData.cityArea
      });
      await api.customers.scratch(phone);
      
      // Wait a bit to show the win
      setTimeout(() => setStatus('scratched'), 2000);
    } catch (error: any) {
      console.error("Registration error:", error);
      alert("Failed to save your reward progress: " + error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      {/* Registration/Input Section */}
      <motion.div 
        layout
        className="md:col-span-7 bento-card p-8 flex flex-col min-h-[400px]"
      >
        <div className="mb-6">
          <h2 className="text-xl font-bold text-stone-900 leading-tight">Welcome to Café Ritual!</h2>
          <p className="text-stone-500 text-sm italic">Register for your visit and get a chance to win a free treat.</p>
        </div>

        {status === 'idle' || status === 'checking' ? (
          <form onSubmit={checkEligibility} className="space-y-4 flex-grow">
            <div>
              <label className="label-text">Full Name</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                placeholder="e.g., Alex Johnson"
              />
            </div>

            <div>
              <label className="label-text">Mobile Number</label>
              <div className="relative">
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                  placeholder="+1 (555) 000-0000"
                />
                <span className="absolute right-4 top-3 text-[10px] bg-amber-100 text-amber-700 font-bold px-2 py-1 rounded">Required</span>
              </div>
            </div>

            <div>
              <label className="label-text">City Area</label>
              <input
                required
                type="text"
                value={formData.cityArea}
                onChange={e => setFormData({ ...formData, cityArea: e.target.value })}
                className="input-field"
                placeholder="e.g., Downtown District"
              />
            </div>

            <button
              disabled={status === 'checking'}
              type="submit"
              className="w-full py-4 bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-200/50 hover:bg-amber-700 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 mt-4"
            >
              {status === 'checking' ? "Verifying..." : "Submit & Get Scratch Card"}
            </button>
          </form>
        ) : status === 'ready' ? (
          <div className="flex-grow flex flex-col items-center justify-center text-center space-y-6 py-8">
            <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 animate-bounce">
              <Coffee size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-stone-900 leading-tight">Look to the right!</h2>
              <p className="text-stone-500 text-sm max-w-xs mx-auto italic">
                Your personalized scratch card has appeared in the dark panel. 
                Use your finger or mouse to reveal your prize!
              </p>
            </div>
          </div>
        ) : status === 'cooldown' ? (
          <div className="flex-grow flex flex-col items-center justify-center text-center space-y-4 py-8">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 mb-2">
              <Clock size={32} />
            </div>
            <h2 className="text-2xl font-bold text-stone-900">Cooldown Active</h2>
            <p className="text-stone-500 text-sm max-w-xs">
              You've already scratched a card today. Our system allows one entry every 24 hours.
            </p>
            <div className="bg-amber-50 px-4 py-2 rounded-lg border border-amber-200">
               <span className="text-amber-800 font-bold tracking-tight">Come back at: {cooldownTime}</span>
            </div>
            <button 
              onClick={() => setStatus('idle')}
              className="text-stone-400 hover:text-amber-600 text-xs font-bold uppercase tracking-widest pt-4"
            >
              Try another number?
            </button>
          </div>
        ) : status === 'scratched' ? (
          <div className="flex-grow flex flex-col items-center justify-center text-center py-10 space-y-6">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-6xl">🎁</motion.div>
            <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Congratulations!</h2>
            <div className="p-8 bg-amber-50 rounded-2xl border-4 border-dashed border-amber-200 w-full">
              <h3 className="text-2xl font-bold text-amber-700">{winOffer?.title}</h3>
              <p className="text-stone-500 mt-2 font-medium italic">{winOffer?.description}</p>
            </div>
            <p className="text-xs text-stone-400 max-w-xs capitalize font-medium">Show this screen to our staff to redeem your offer!</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-stone-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-stone-800 transition-all flex items-center gap-2"
            >
              Finish Session <Check size={18} />
            </button>
          </div>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-center py-10">
            <p className="text-red-500 font-bold mb-4">{errorMsg}</p>
            <button onClick={() => setStatus('idle')} className="px-6 py-2 bg-stone-100 rounded-lg text-stone-600 font-bold">Try Again</button>
          </div>
        )}

        <div className="mt-8 p-4 bg-stone-50 rounded-2xl border border-dashed border-stone-300 flex items-center gap-3">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
          <p className="text-[11px] text-stone-500 font-semibold italic leading-snug">
            Your data is stored securely. Existing customers' visit counts are merged automatically.
          </p>
        </div>
      </motion.div>

      {/* Scratch Viewport / Status Section */}
      <div className="md:col-span-5 bento-card-dark p-8 flex flex-col items-center justify-center text-center overflow-hidden relative min-h-[400px]">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-amber-500/10 rounded-full blur-[80px]"></div>
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-stone-100/5 rounded-full blur-[60px]"></div>
        
        <h3 className="text-amber-400 font-extrabold text-xs uppercase tracking-[0.3em] mb-8 relative">
          {status === 'ready' ? 'Scratch Your Gift' : 'Ready to Scratch?'}
        </h3>

        <div className="relative z-10 w-full flex justify-center">
          {status === 'ready' && winOffer ? (
            <ScratchCard
              offerTitle={winOffer.title}
              offerDescription={winOffer.description}
              onScratchComplete={handleScratchComplete}
              className="max-w-[280px]"
            />
          ) : (
            <div className="w-full aspect-square max-w-[240px] bg-gradient-to-br from-stone-800 to-stone-950 rounded-3xl border-4 border-stone-700/50 flex flex-col items-center justify-center relative group">
              <div className="grid grid-cols-4 grid-rows-4 gap-1 absolute inset-4 opacity-5">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-sm"></div>
                ))}
              </div>
              <div className="z-10 text-center px-4">
                <div className="w-16 h-16 bg-amber-500/90 rounded-2xl mx-auto mb-6 flex items-center justify-center transform group-hover:rotate-12 transition-transform shadow-lg shadow-amber-500/20">
                  <Coffee size={32} className="text-stone-900" />
                </div>
                <p className="text-stone-400 font-bold text-lg leading-tight">
                  Submit Details<br/>
                  <span className="text-amber-400/80 text-sm">To Reveal Your Offer</span>
                </p>
              </div>
            </div>
          )}
        </div>

        <p className="text-stone-500 text-[10px] mt-10 max-w-[200px] leading-relaxed font-medium">
          {status === 'scratched' 
            ? 'Success! Show the revealed offer to the barista for validation.'
            : 'Offers valid for local use only. Present screen to the host at checkout.'}
        </p>
      </div>

      {/* Rules Column */}
      <div className="md:col-span-4 bento-card bg-amber-50 p-6 border-amber-200 flex flex-col">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-amber-600 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-sm">!</div>
          <h4 className="font-extrabold text-amber-900 text-xs tracking-widest uppercase">Cooldown Rules</h4>
        </div>
        <ul className="text-[11px] text-amber-800/70 space-y-3 font-semibold">
          <li className="flex gap-2 items-start">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1 flex-shrink-0"></div>
            One scratch permitted every 24 hours.
          </li>
          <li className="flex gap-2 items-start">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1 flex-shrink-0"></div>
            System validates play history automatically.
          </li>
          <li className="flex gap-2 items-start">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1 flex-shrink-0"></div>
            Rewards are randomized and non-transferable.
          </li>
        </ul>
        <div className="mt-auto pt-6">
          <div className="text-[10px] text-amber-700 bg-amber-200/50 px-3 py-1.5 rounded-lg w-fit font-bold border border-amber-300/30">
            Wait Period: 24:00:00
          </div>
        </div>
      </div>

      {/* Additional Info / Marketing Bento */}
      <div className="md:col-span-8 bento-card p-6 flex flex-col md:flex-row gap-6 bg-stone-900 text-white border-transparent overflow-hidden group">
        <div className="md:w-1/2 space-y-4 relative z-10">
          <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest">Our Promise</h4>
          <p className="text-stone-400 text-xs leading-relaxed font-medium">
            We use a transparent randomization system to ensure fair rewards for every visitor. 
            Enjoy your handcrafted moments with us.
          </p>
          <div className="flex gap-2">
            {['Crafted', 'Fair', 'Daily'].map(tag => (
              <span key={tag} className="text-[9px] bg-stone-800 px-2 py-1 rounded-md text-stone-500 font-bold border border-stone-700">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="md:w-1/2 bg-stone-800 rounded-2xl p-4 flex items-center justify-center relative overflow-hidden border border-stone-700">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-600/10 rounded-full blur-2xl"></div>
          <Coffee size={48} className="text-stone-700 group-hover:scale-110 transition-transform duration-500" />
        </div>
      </div>
    </div>
  );
};
