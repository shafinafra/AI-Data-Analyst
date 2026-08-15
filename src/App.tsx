import React, { useState, useEffect } from 'react';
import { ChatMessage, Dataset } from './types';
import { getSampleDatasets } from './data/sampleDatasets';
import { executeAnalysis } from './lib/analysisEngine';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { DataPreviewModal } from './components/DataPreviewModal';
import { DataCleanerModal } from './components/DataCleanerModal';
import { DatasetInsightsPanel } from './components/DatasetInsightsPanel';

export default function App() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [activeDataset, setActiveDataset] = useState<Dataset | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'chat' | 'insights'>('chat');
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [isCleanerModalOpen, setIsCleanerModalOpen] = useState(false);

  // Initialize with sample datasets on mount
  useEffect(() => {
    const samples = getSampleDatasets();
    setDatasets(samples);
    if (samples.length > 0) {
      setActiveDataset(samples[0]);

      // Add welcoming message
      const initialWelcome: ChatMessage = {
        id: 'welcome_msg',
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `Hello! I'm your AI Data Analyst. I've automatically loaded '${samples[0].name}' (${samples[0].rows.length} records, ${samples[0].meta.totalCols} columns). Ask me any question or ask for visualizations!`,
        suggestedQuestions: [
          'Give me a summary of this dataset',
          'What is the total revenue?',
          'Which category performed best?',
          'Show the sales trend over time',
        ],
      };
      setMessages([initialWelcome]);
    }
  }, []);

  // Handle selecting or uploading a dataset
  const handleSelectDataset = (dataset: Dataset) => {
    setActiveDataset(dataset);
    setDatasets((prev) => {
      if (prev.some((d) => d.id === dataset.id)) {
        return prev.map((d) => (d.id === dataset.id ? dataset : d));
      }
      return [dataset, ...prev];
    });

    // Notify user in chat
    const switchMsg: ChatMessage = {
      id: `switch_${Date.now()}`,
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `Loaded dataset '${dataset.name}' containing ${dataset.rows.length.toLocaleString()} rows and ${dataset.meta.totalCols} columns. I'm ready for your questions!`,
      suggestedQuestions: [
        'Give me a summary of this dataset',
        'Find missing values and anomalies',
        'Show top 5 categories',
      ],
    };
    setMessages((prev) => [...prev, switchMsg]);
  };

  // Handle chat message submit
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      if (!activeDataset) {
        const noDatasetMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: 'Please upload a CSV/Excel file or choose a sample dataset from the left sidebar before asking questions.',
        };
        setMessages((prev) => [...prev, noDatasetMsg]);
        setIsLoading(false);
        return;
      }

      // 1. Call Express server route `/api/chat` with Gemini model
      const conversationHistory = messages.slice(-6).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: conversationHistory,
          activeDatasetName: activeDataset.name,
          datasetMeta: activeDataset.meta,
        }),
      });

      const serverData = await res.json();

      let explanation = "Analyzed your question against the dataset.";
      let operation = undefined;
      let chartRecommendation = undefined;
      let suggestedFollowUps = undefined;

      if (serverData.success && serverData.result) {
        explanation = serverData.result.explanation || explanation;
        operation = serverData.result.operation;
        chartRecommendation = serverData.result.chartRecommendation;
        suggestedFollowUps = serverData.result.suggestedFollowUps;
      }

      // 2. Execute exact mathematical data analysis on actual dataset rows
      const analysisResult = executeAnalysis(
        activeDataset.rows,
        activeDataset.meta,
        operation,
        chartRecommendation
      );

      // Merge server response explanation & follow ups if available
      if (explanation) analysisResult.explanation = explanation;
      if (suggestedFollowUps && suggestedFollowUps.length > 0) {
        analysisResult.suggestedFollowUps = suggestedFollowUps;
      }

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: analysisResult.explanation,
        analysisResult,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error('Chat error:', err);

      // Graceful fallback execution
      if (activeDataset) {
        const fallbackResult = executeAnalysis(activeDataset.rows, activeDataset.meta);
        const fallbackMsg: ChatMessage = {
          id: `ai_fallback_${Date.now()}`,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: `Processed dataset calculation: ${fallbackResult.explanation}`,
          analysisResult: fallbackResult,
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activeDataset={activeDataset}
        onSelectDataset={handleSelectDataset}
        onOpenTableModal={() => setIsTableModalOpen(true)}
        onOpenCleanerModal={() => setIsCleanerModalOpen(true)}
        onClearChat={handleClearChat}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {activeTab === 'chat' ? (
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            activeDataset={activeDataset}
            isLoading={isLoading}
          />
        ) : (
          <div className="flex-1 overflow-y-auto p-6 max-w-6xl w-full mx-auto">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Dataset Profiling & Insights</h2>
                <p className="text-xs text-slate-500">Automated quality metrics, dimension overview, and column statistics</p>
              </div>
            </div>
            <DatasetInsightsPanel
              dataset={activeDataset}
              onOpenTableModal={() => setIsTableModalOpen(true)}
              onOpenCleanerModal={() => setIsCleanerModalOpen(true)}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      <DataPreviewModal
        dataset={activeDataset}
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
      />

      <DataCleanerModal
        dataset={activeDataset}
        isOpen={isCleanerModalOpen}
        onClose={() => setIsCleanerModalOpen(false)}
        onApplyCleaning={(cleanedDataset) => {
          handleSelectDataset(cleanedDataset);
          setIsCleanerModalOpen(false);
        }}
      />
    </div>
  );
}
