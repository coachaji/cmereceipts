
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { ChatBot } from './components/ChatBot';
import { Loader } from './components/Loader';
import { analyzeReceipts, getChatResponse } from './services/geminiService';
import { AnalysisResult, ChatMessage, ChatMessageSender } from './types';

enum Tab {
  Analysis = 'Analysis',
  Chat = 'Chat'
}

const App: React.FC = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>(Tab.Analysis);

    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
        { sender: ChatMessageSender.Bot, text: "Hello! Upload some receipts and I can help you analyze your spending. Feel free to ask me anything about it." }
    ]);
    const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

    const handleFilesSelected = useCallback((selectedFiles: File[]) => {
        setFiles(selectedFiles);
        if(selectedFiles.length === 0) {
            setAnalysisResult(null);
            setError(null);
        }
    }, []);
    
    const handleAnalyze = async () => {
        if (files.length === 0) {
            setError("Please select at least one receipt image to analyze.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const result = await analyzeReceipts(files);
            setAnalysisResult(result);
        } catch (e) {
            setError(e instanceof Error ? e.message : "An unknown error occurred.");
            setAnalysisResult(null);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = async (message: string) => {
        const newUserMessage: ChatMessage = { sender: ChatMessageSender.User, text: message };
        setChatMessages(prev => [...prev, newUserMessage]);
        setIsChatLoading(true);

        try {
            const botResponseText = await getChatResponse(chatMessages, message, analysisResult);
            const botMessage: ChatMessage = { sender: ChatMessageSender.Bot, text: botResponseText };
            setChatMessages(prev => [...prev, botMessage]);
        } catch (e) {
            const errorMessage: ChatMessage = { sender: ChatMessageSender.Bot, text: "Sorry, I encountered an error. Please try again." };
            setChatMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsChatLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
            <header className="bg-white dark:bg-slate-800 shadow-md">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-3">
                    <svg className="w-8 h-8 text-indigo-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12.25 2c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm-1.96 4.04l2.83 2.83-2.83 2.83-1.41-1.41 1.41-1.42-1.41-1.41 1.41-1.42zm1.96 11.92c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm1.41-6.59l-1.41 1.42-1.41-1.42 1.41-1.41 1.41 1.41zm1.55-1.55l-2.83-2.83 2.83-2.83 1.41 1.41-1.41 1.42 1.41 1.41-1.41 1.42z"/></svg>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Receipt Guardian</h1>
                </div>
            </header>

            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                        <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                            <h2 className="text-xl font-semibold mb-4 text-slate-800 dark:text-slate-100">Upload Receipts</h2>
                            <FileUpload onFilesSelected={handleFilesSelected} isLoading={isLoading}/>
                            <button
                                onClick={handleAnalyze}
                                disabled={isLoading || files.length === 0}
                                className="w-full mt-6 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                {isLoading ? 'Analyzing...' : 'Analyze Receipts'}
                            </button>
                            {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
                        </div>

                         <div className="lg:hidden">
                            <div className="border-b border-slate-300 dark:border-slate-700 mb-4">
                                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                                    <button onClick={() => setActiveTab(Tab.Analysis)} className={`${activeTab === Tab.Analysis ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Analysis</button>
                                    <button onClick={() => setActiveTab(Tab.Chat)} className={`${activeTab === Tab.Chat ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Chat</button>
                                </nav>
                            </div>
                         </div>

                        <div className="hidden lg:block h-[36rem]">
                           <ChatBot messages={chatMessages} onSendMessage={handleSendMessage} isLoading={isChatLoading} />
                        </div>

                    </div>
                    
                    <div className="lg:col-span-2 relative">
                        {isLoading && <Loader />}

                        <div className="hidden lg:block">
                           <AnalysisDisplay analysis={analysisResult} />
                        </div>
                       
                        <div className="lg:hidden">
                            {activeTab === Tab.Analysis && <AnalysisDisplay analysis={analysisResult} />}
                            {activeTab === Tab.Chat && <div className="h-[36rem]"><ChatBot messages={chatMessages} onSendMessage={handleSendMessage} isLoading={isChatLoading} /></div>}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
