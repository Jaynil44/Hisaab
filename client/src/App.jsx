import { useNavigate, Routes, Route } from "react-router-dom";
import JoinGroup from "./pages/JoinGroup";
import { useUser } from "@clerk/clerk-react";
import { ArrowRight, CheckCircle, Shield, Zap } from "lucide-react"; // Install lucide-react if you haven't
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const Home = () => {
  const navigate = useNavigate();
  const { isSignedIn } = useUser();

  const handleGetStarted = () => {
    if (isSignedIn) {
      navigate("/dashboard");
    } else {
      navigate("/sign-in");//look upon this..think about the sign in page.
    }
  };

  return (
    <>
    <Navbar/>
    <div className="min-h-screen py-30 bg-slate-50 font-sans text-slate-900">
      {/* 2. Hero Section => shall make it in another section. */}
      <header className="max-w-5xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold tracking-wide uppercase mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
          v1.0 is now live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-8 leading-tight">
          Split bills <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-teal-500">without the awkwardness.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
          Hisaab keeps track of your shared expenses and balances with housemates, trips, and friends. No more "I'll pay you back later" notes.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={handleGetStarted}
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
          >
            Get Started Free <ArrowRight size={20} />
          </button>
        </div>
      </header>

      {/* 3. Features Grid => make it in another section */}
      <section className="bg-white py-24 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-xl flex items-center justify-center mb-6">
                <Zap size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-800">Instant Splitting</h3>
              <p className="text-slate-500 leading-relaxed">
                Add an expense and we immediately calculate who owes what. No spreadsheets required.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mb-6">
                <Shield size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-800">Secure & Private</h3>
              <p className="text-slate-500 leading-relaxed">
                Your data is encrypted and secure. We value your privacy and financial data integrity.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-6">
                <CheckCircle size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-800">Total Clarity</h3>
              <p className="text-slate-500 leading-relaxed">
                See exactly where your money went with detailed reports and activity logs.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
    <Footer/>
    </>
  );
};

export default Home;