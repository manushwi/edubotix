import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageSquare, Languages, FileText, Sparkles } from "lucide-react";
import { PDFUploader } from "@/components/PDFUploader";
import type { PDFParseResult } from "@/lib/pdf-parser";
import { SparklesCore } from "@/components/ui/sparkles";

const features = [
  {
    icon: FileText,
    title: "PDF Analysis",
    description: "Upload any PDF - digital or scanned with OCR support",
  },
  {
    icon: Languages,
    title: "Multilingual",
    description: "Chat in English, Hindi, or Hinglish seamlessly",
  },
  {
    icon: MessageSquare,
    title: "AI-Powered Chat",
    description: "Ask questions and get accurate answers from your document",
  },
  {
    icon: Sparkles,
    title: "Smart Context",
    description: "AI understands and remembers your conversation",
  },
];

export default function Index() {
  const navigate = useNavigate();

  const handleUploadSuccess = (result: PDFParseResult) => {
    // Store PDF data in sessionStorage for the chat page
    sessionStorage.setItem(
      "pdfDocument",
      JSON.stringify({
        fileName: result.fileName,
        pageCount: result.pageCount,
        text: result.text,
        isScanned: result.isScanned,
      })
    );
    navigate("/chat");
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-glow opacity-40" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-glow opacity-30" />
      </div>

      <div className="relative z-10">
        <SparklesCore
          background="transparent"
          minSize={0.4}
          maxSize={1}
          particleDensity={200}
          className="w-full absolute"
          particleColor="#FFFFFF"
        />
        {/* Header */}
        <header className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-button">
              <MessageSquare className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">
              EduBotix
            </span>
          </motion.div>
        </header>
        {/* Hero Section */}
        <main className="container mx-auto px-4 py-12 md:py-20">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-8xl font-bold tracking-tight mb-6"
            >
              Automate Campus <br></br>{" "}
              <span className="text-sky-500">Queries with AI.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground max-w-2xl my-0 mx-auto"
            >
              Multilingual chatbot and document validation for colleges. <br />
              Upload any PDF and start asking questions in English, Hindi, or
              Hinglish. Powered by advanced AI for accurate, context-aware
              answers.
            </motion.p>
          </div>

          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-20"
          >
            <PDFUploader onUploadSuccess={handleUploadSuccess} />
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="glass-surface rounded-xl p-6 text-center group hover:border-primary/30 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="container mx-auto px-4 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            EduBotix developed by Manushwi Raj Bhardwaj
          </p>
        </footer>
      </div>
    </div>
  );
}
