import React from 'react';
import { Calendar, ShoppingBag, Sparkles, Star, ArrowRight, ShieldCheck } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative bg-stone-900 text-white py-28 px-6 md:px-12 text-center overflow-hidden">
        {/* Abstract Golden Pattern Overlay */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="absolute inset-0 opacity-40 bg-[url('https://picsum.photos/1920/1080?grayscale&blur=2')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900/80 via-stone-900/60 to-stone-900"></div>
        
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="flex justify-center mb-6">
             <div className="h-1 w-24 bg-amber-500 rounded-full"></div>
          </div>
          <span className="inline-block py-1.5 px-5 rounded-full bg-stone-800/80 border border-amber-500/30 text-amber-400 text-base font-medium mb-8 backdrop-blur-sm">
            សោភ័ណភាព និង ទំនុកចិត្ត
          </span>
          <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-wide leading-tight drop-shadow-lg">
            សម្រស់ពិត <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-500 to-amber-200 animate-shine bg-[length:200%_auto]">
              បែបខ្មែរទំនើប
            </span>
          </h1>
          <p className="text-lg md:text-2xl text-stone-300 mb-10 max-w-3xl mx-auto font-light leading-relaxed">
            ផ្តល់ជូនលោកអ្នកនូវសេវាកម្មកែសម្ផស្សលំដាប់ខ្ពស់ ដោយរក្សាបាននូវតម្លៃនៃវប្បធម៌ និងគុណភាពស្តង់ដារអន្តរជាតិ។
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <button 
              onClick={() => onNavigate('book')}
              className="px-10 py-4 bg-amber-600 hover:bg-amber-700 text-white text-lg font-bold rounded-full transition-all flex items-center justify-center gap-3 shadow-lg shadow-amber-900/40 hover:-translate-y-1"
            >
              <Calendar className="w-6 h-6" />
              កក់ការណាត់ជួប
            </button>
            <button 
              onClick={() => onNavigate('shop')}
              className="px-10 py-4 bg-white/10 hover:bg-white/20 text-white text-lg font-bold rounded-full transition-all flex items-center justify-center gap-3 backdrop-blur-md border border-white/20 hover:-translate-y-1"
            >
              <ShoppingBag className="w-6 h-6" />
              មើលផលិតផល
            </button>
          </div>
        </div>
      </section>

      {/* HIGHLIGHT PROMOTION SECTION */}
      {/* Designed to look like a framed masterpiece using double borders and deep colors */}
      <section className="py-16 px-4 md:px-6 max-w-7xl mx-auto -mt-20 relative z-20">
        <div className="p-2 bg-gradient-to-br from-amber-400 via-amber-600 to-amber-800 rounded-[2.5rem] shadow-2xl">
          <div className="bg-khmer-red rounded-[2rem] border-4 border-stone-900 overflow-hidden relative">
            {/* Decorative Corner Accents (simulated via CSS) */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-amber-500/30 rounded-tl-3xl m-4 pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-amber-500/30 rounded-br-3xl m-4 pointer-events-none"></div>

            <div className="grid md:grid-cols-12 gap-0 relative">
              {/* Content Side */}
              <div className="md:col-span-7 p-8 md:p-14 lg:p-16 flex flex-col justify-center relative z-10">
                 {/* Floating particles background */}
                 <div className="absolute top-10 left-10 w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                 <div className="absolute bottom-20 right-20 w-3 h-3 bg-amber-600 rounded-full animate-pulse delay-75"></div>

                 <div className="flex items-center gap-3 mb-6">
                   <span className="flex items-center gap-2 bg-amber-950/50 border border-amber-500/50 text-amber-400 px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider shadow-inner">
                     <Star className="w-4 h-4 fill-amber-400 animate-spin-slow" /> ប្រូម៉ូសិនពិសេស
                   </span>
                 </div>
                 
                 <h2 className="text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6 leading-[1.1]">
                   ឈុតថែរក្សាសក់ <br/>
                   <span className="text-amber-400 font-black drop-shadow-md">បែបបុរាណ</span>
                 </h2>
                 
                 <p className="text-amber-100/80 text-lg md:text-xl mb-10 leading-relaxed max-w-lg">
                   ផ្សំឡើងពីឱសថបុរាណខ្មែរពិតៗ ជួយឱ្យសក់ដុះលឿន ខ្មៅរលោង និងមានទម្ងន់។ បញ្ចុះតម្លៃពិសេសសម្រាប់ខែនេះ!
                 </p>
                 
                 <div className="flex flex-wrap items-end gap-6 mb-12">
                   <div className="flex flex-col">
                     <span className="text-amber-500/60 text-lg font-bold line-through decoration-2 decoration-red-500 mb-1">$50.00</span>
                     <span className="text-6xl md:text-7xl font-black text-white tracking-tighter drop-shadow-xl">
                       $40<span className="text-4xl align-top text-amber-400">.00</span>
                     </span>
                   </div>
                   <div className="h-16 w-px bg-white/20 mx-2 hidden sm:block"></div>
                   <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-xl max-w-xs">
                     <p className="text-white text-sm font-medium flex items-start gap-2">
                       <ShieldCheck className="w-5 h-5 text-green-400 shrink-0" />
                       ធានាគុណភាព ១០០% ឬបង្វិលប្រាក់ជូនវិញ
                     </p>
                   </div>
                 </div>
                 
                 <div>
                   <button 
                    onClick={() => onNavigate('shop')}
                    className="group relative overflow-hidden bg-amber-500 hover:bg-amber-400 text-stone-900 text-xl font-black px-12 py-5 rounded-2xl shadow-[0_10px_40px_-10px_rgba(217,119,6,0.5)] transition-all transform hover:scale-105"
                   >
                     <span className="relative z-10 flex items-center gap-3">
                       ទិញឥឡូវនេះ <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                     </span>
                     {/* Shine Effect */}
                     <div className="absolute inset-0 -translate-x-full group-hover:animate-shine bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12"></div>
                   </button>
                   <p className="mt-4 text-amber-500/60 text-xs font-medium tracking-widest uppercase">
                     * មានកំណត់សម្រាប់តែ 50 នាក់ដំបូង
                   </p>
                 </div>
              </div>
              
              {/* Image Side */}
              <div className="md:col-span-5 relative h-96 md:h-auto overflow-hidden bg-stone-800">
                <div className="absolute inset-0 bg-gradient-to-t from-khmer-red via-transparent to-transparent z-10 opacity-80 md:bg-gradient-to-l"></div>
                <img 
                  src="https://picsum.photos/800/1200?random=20" 
                  alt="Traditional Khmer Beauty Product" 
                  className="w-full h-full object-cover object-center transform transition-transform duration-1000 hover:scale-110 opacity-90 mix-blend-overlay"
                />
                {/* Ornamental Circle */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[80%] border border-amber-500/20 rounded-full z-0 pointer-events-none animate-float"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-amber-600 font-bold tracking-widest uppercase text-sm mb-2 block">Our Values</span>
          <h2 className="text-3xl md:text-5xl font-bold text-stone-800">ហេតុអ្វីជ្រើសរើសយើង?</h2>
          <div className="flex justify-center mt-4">
            <div className="w-3 h-3 bg-amber-500 rotate-45 mx-1"></div>
            <div className="w-3 h-3 bg-stone-800 rotate-45 mx-1"></div>
            <div className="w-3 h-3 bg-amber-500 rotate-45 mx-1"></div>
          </div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-10">
          {[
            {
              icon: Sparkles,
              title: "អ្នកជំនាញពិតប្រាកដ",
              desc: "ជាងដែលមានជំនាញច្បាស់លាស់ និងមានបទពិសោធន៍ច្រើនឆ្នាំក្នុងការថែរក្សាសម្រស់។",
              color: "bg-amber-100 text-amber-700"
            },
            {
              icon: Calendar,
              title: "កក់ងាយស្រួល",
              desc: "ប្រព័ន្ធកក់ដែលទំនើប រហ័ស និងអាចមើលតារាងពេលវេលាទំនេរបានភ្លាមៗ។",
              color: "bg-stone-100 text-stone-700"
            },
            {
              icon: ShoppingBag,
              title: "ផលិតផលគុណភាព",
              desc: "ផលិតផលដែលត្រូវបានជ្រើសរើសយ៉ាងសម្រិតសម្រាំង ដើម្បីសុខភាពសក់ និងស្បែករបស់អ្នក។",
              color: "bg-orange-100 text-orange-700"
            }
          ].map((feature, idx) => (
            <div key={idx} className="bg-white p-10 rounded-[2rem] shadow-sm border border-stone-100 text-center hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group">
              <div className={`w-20 h-20 ${feature.color} rounded-2xl rotate-3 group-hover:rotate-12 transition-transform flex items-center justify-center mx-auto mb-8 shadow-inner`}>
                <feature.icon className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-stone-800">{feature.title}</h3>
              <p className="text-stone-500 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;