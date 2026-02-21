import { useState } from "react";
import { Search, Loader2, CheckCircle2, AlertCircle, Github, Code2, MessageSquareText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import { reviewMergeRequest } from "./services/geminiService";

interface MRData {
  mr: {
    title: string;
    description: string;
    web_url: string;
  };
  diffs: any[];
}

export default function App() {
  const [projectId, setProjectId] = useState("");
  const [mrIid, setMrIid] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<string | null>(null);
  const [mrInfo, setMrInfo] = useState<MRData["mr"] | null>(null);

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setReview(null);
    setMrInfo(null);

    try {
      const response = await fetch(`/api/gitlab/mr?projectId=${projectId}&mrIid=${mrIid}`);
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to fetch MR data");
      }

      const data: MRData = await response.json();
      setMrInfo(data.mr);

      const reviewText = await reviewMergeRequest(data.mr.title, data.mr.description, data.diffs);
      setReview(reviewText || "No review generated.");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E4E3E0] font-sans selection:bg-[#E4E3E0] selection:text-[#0A0A0A]">
      {/* Header */}
      <header className="border-b border-[#2A2A2A] p-6 flex justify-between items-center bg-[#0A0A0A]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#E4E3E0] rounded-lg">
            <Code2 className="text-[#0A0A0A] w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight uppercase">GitLab MR Reviewer</h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono opacity-50 uppercase tracking-widest">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          System Active
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 md:p-12">
        {/* Input Section */}
        <section className="mb-12">
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-2xl p-8 shadow-[8px_8px_0px_0px_rgba(255,255,255,0.03)]">
            <h2 className="font-serif italic text-2xl mb-6 text-white">Initialize Review</h2>
            <form onSubmit={handleReview} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest opacity-60">Project ID / Path</label>
                <input
                  type="text"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  placeholder="e.g. 12345 or group/project"
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E4E3E0]/20 transition-all font-mono text-sm placeholder:opacity-30"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest opacity-60">MR IID</label>
                <input
                  type="text"
                  value={mrIid}
                  onChange={(e) => setMrIid(e.target.value)}
                  placeholder="e.g. 42"
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E4E3E0]/20 transition-all font-mono text-sm placeholder:opacity-30"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="md:col-span-2 bg-[#E4E3E0] text-[#0A0A0A] py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-white active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-white/5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Changes...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Start Review
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-red-950/30 border border-red-900/50 text-red-200 p-6 rounded-2xl flex items-start gap-4 mb-8"
            >
              <AlertCircle className="w-6 h-6 shrink-0 text-red-500" />
              <div>
                <h3 className="font-bold mb-1">Error Encountered</h3>
                <p className="text-sm opacity-90">{error}</p>
              </div>
            </motion.div>
          )}

          {mrInfo && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-[#141414] border border-[#2A2A2A] rounded-xl">
                  <Github className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{mrInfo.title}</h3>
                  <a
                    href={mrInfo.web_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                  >
                    View on GitLab →
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {review && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="bg-[#141414] border border-[#2A2A2A] rounded-2xl overflow-hidden shadow-[8px_8px_0px_0px_rgba(255,255,255,0.02)]">
                <div className="bg-[#1A1A1A] border-b border-[#2A2A2A] p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <MessageSquareText className="text-[#E4E3E0] w-5 h-5" />
                    <h3 className="text-[#E4E3E0] font-mono text-xs uppercase tracking-widest">Gemini Analysis Report</h3>
                  </div>
                  <div className="text-[10px] font-mono opacity-40 uppercase tracking-tighter">
                    Model: Gemini 3.1 Pro
                  </div>
                </div>
                <div className="p-8 prose prose-invert max-w-none prose-headings:font-serif prose-headings:italic prose-headings:text-white prose-p:text-[#E4E3E0]/80 prose-li:text-[#E4E3E0]/80 prose-code:text-emerald-400 prose-pre:bg-[#0A0A0A] prose-pre:border prose-pre:border-[#2A2A2A]">
                  <Markdown>{review}</Markdown>
                </div>
              </div>

              <div className="flex justify-center pb-12">
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-950/30 border border-emerald-900/50 rounded-full text-emerald-400 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Review Completed Successfully
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!loading && !review && !error && (
          <div className="text-center py-20 opacity-10">
            <Code2 className="w-12 h-12 mx-auto mb-4" />
            <p className="font-mono text-xs uppercase tracking-[0.2em]">Awaiting Input Parameters</p>
          </div>
        )}
      </main>
    </div>
  );
}
