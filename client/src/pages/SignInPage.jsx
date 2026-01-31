import { SignIn } from "@clerk/clerk-react";
import { ArrowLeft, Wallet } from "lucide-react";
import { Link } from "react-router-dom";

const SignInPage = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative overflow-hidden">
      
      {/* 1. Background Decoration (Subtle Blobs) */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* 2. Top Bar (Logo & Back Button) */}
      <div className="absolute top-8 left-8 flex items-center gap-4 z-10">
        <Link 
          to="/" 
          className="p-2 rounded-full bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-800 hover:text-indigo-600 transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                <Wallet size={16} />
            </div>
            <span className="font-bold text-xl text-slate-800 dark:text-white">Hisaab</span>
        </div>
      </div>

      {/* 3. The Main Card */}
      <div className="w-full max-w-md p-6 z-10">
        <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome back!</h1>
            <p className="text-slate-500 dark:text-slate-400">
                Sign in to manage your shared expenses.
            </p>
        </div>

        {/* 🟢 CLERK COMPONENT */}
        <div className="flex justify-center">
            <SignIn 
                signUpUrl={import.meta.env.VITE_CLERK_SIGN_UP_URL}
                forceRedirectUrl={import.meta.env.VITE_CLERK_AFTER_SIGN_UP_URL}
                appearance={{
                    elements: {
                        rootBox: "w-full",
                        card: "shadow-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl",
                        headerTitle: "hidden", // We used our own title above
                        headerSubtitle: "hidden",
                        socialButtonsBlockButton: "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-200",
                        dividerLine: "bg-slate-200 dark:bg-slate-700",
                        dividerText: "text-slate-400 dark:text-slate-500",
                        formFieldLabel: "text-slate-600 dark:text-slate-300",
                        formFieldInput: "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white",
                        footerActionLink: "text-indigo-600 dark:text-indigo-400 font-bold hover:text-indigo-700",
                        formButtonPrimary: "bg-indigo-600 hover:bg-indigo-700 text-white normal-case text-sm font-bold"
                    }
                }}
            />
        </div>
      </div>

      {/* 4. Footer Note */}
      <p className="absolute bottom-6 text-xs text-slate-400 dark:text-slate-600">
        © 2026 Hisaab Inc. Secure Login.
      </p>

    </div>
  );
};

export default SignInPage;