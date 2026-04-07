import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-semibold">Page not found</h1>
        <Link to="/" className="mt-4 inline-block text-sm underline">
          Back to home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
