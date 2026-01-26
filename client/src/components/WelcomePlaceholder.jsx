import { useUser } from "@clerk/clerk-react";

const WelcomePlaceholder = () => {
  const { user } = useUser();

  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-white">
      
      {/* 1. Illustration (Use an SVG or Emoji) */}
      <div className="bg-blue-50 p-6 rounded-full mb-6">
        <span className="text-6xl">💸</span> 
        {/* Or use an icon library like Lucide-React: <Receipt size={64} className="text-blue-500" /> */}
      </div>

      {/* 2. Greeting */}
      <h2 className="text-2xl font-bold text-gray-800 mb-2">
        Welcome, {user?.firstName}!
      </h2>

      {/* 3. Helper Text */}
      <p className="text-gray-500 max-w-md mb-8">
        Select a group from the sidebar to check your shared expenses, 
        or check your global summary in My Activity.
      </p>

      {/* 4. Quick Actions (Optional) */}
      <div className="flex gap-4">
        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition">
          Create New Group
        </button>
        <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">
          View Activity
        </button>
      </div>

    </div>
  );
};

export default WelcomePlaceholder;