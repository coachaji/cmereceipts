
import React from 'react';

const messages = [
  "Analyzing pixels...",
  "Extracting item details...",
  "Categorizing expenses...",
  "Running the numbers...",
  "Consulting with the AI accountant...",
  "Almost there..."
];

export const Loader: React.FC<{}> = () => {
  const [message, setMessage] = React.useState(messages[0]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setMessage(prevMessage => {
        const currentIndex = messages.indexOf(prevMessage);
        const nextIndex = (currentIndex + 1) % messages.length;
        return messages[nextIndex];
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 bg-slate-900 bg-opacity-70 backdrop-blur-sm flex flex-col items-center justify-center z-50 transition-opacity duration-300">
      <div className="w-16 h-16 border-4 border-t-transparent border-indigo-400 rounded-full animate-spin"></div>
      <p className="mt-4 text-white text-lg font-medium transition-opacity duration-500">{message}</p>
    </div>
  );
};
