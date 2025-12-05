# 🎓 EduBotix – AI-Powered Multilingual Campus Assistant

EduBotix is an AI-driven, multilingual campus chatbot designed to simplify access to academic information, validate student documents, and reduce administrative workload in Indian colleges and universities.  
Built using a modern tech stack, EduBotix focuses on **inclusivity, automation, accuracy, and scalability**.

---

## 📌 Problem Statement

Students in Indian colleges face daily challenges such as:

- Long queues for basic queries (fees, documents, deadlines)  
- Outdated notice boards and scattered information sources  
- Circulars released as long English PDFs, difficult for many Hindi/regional language speakers  
- Confusing scholarship and certificate submission processes  
- Administrators overloaded with repetitive, low-value queries  

### 🎯 Impact

- **Student frustration**: Missed deadlines, confusion, wasted time  
- **Administrative overload**: Hours spent addressing trivial queries  
- **Information inequity**: Non-English speakers cannot understand critical updates  

---

## 👩‍🎓 Target Audience

### Primary Users
- Students (especially Tier-2 & Tier-3 city colleges)

### Secondary Users
- Administrative staff  
- Student volunteers  

### Institutional Users
- Colleges seeking scalable and multilingual student-support solutions  

---

## 💡 Our Unique Solution

EduBotix is the **first multilingual campus chatbot** that combines:

### ✔️ Conversational Q&A (English, Hindi & regional languages)  
### ✔️ Document compliance validation (forms, certificates, PDFs)  
### ✔️ Circular-based verified responses using vector search  
### ✔️ Low-code automation through n8n workflows  
### ✔️ Human fallback for sensitive or unresolved queries  

### 🔑 Key Features

- 🌐 **Multilingual Chat Interface**  
- 📄 **Circular Upload + AI Search** (PDF ingestion → vector database)  
- 📤 **Real-time Document Validation**  
- 🧠 **LLM-powered reasoning** (OpenAI/Gemini)  
- 👨‍💼 **Human Escalation Mode**  
- 📊 **Secure Logging & Dashboards**  

---

## 🧱 Tech Stack

### **Frontend**
- Next.js  
- TailwindCSS  
- Chat UI + File Upload  

### **AI Layer**
- **Gemini API / OpenAI API**  
- Intent classification  
- Multilingual translation  
- Document validation  
- Contextual answering  

### **File Parsing**
- PDF.js (for text extraction)

### **Database & Storage**
- Supabase (logs, metadata, uploads)

### **Hosting**
- Vercel (Frontend)  
- Render / n8n Cloud (Backend)  

---

## 🏗️ System Architecture

1. **Query Input**  
   Student sends a message or uploads a document.

2. **Language Detection & Translation**  
   Query is auto-detected → translated to English.

3. **Contextual Search**  
   Vector DB retrieves the correct circular chunk.

4. **AI Processing**  
   LLM answers using the exact context or verifies the document.

5. **Response Delivery**  
   Output is translated back into the student’s chosen language.

6. **Human Escalation**  
   Triggered for low-confidence or complex cases.

7. **Secure Logging**  
   All interactions stored for analytics and admin dashboards.

---

## 🚀 Feasibility

- ✔️ Low implementation cost  
- ✔️ Built using open-source & low-code tools  
- ✔️ Easy to integrate into college websites or WhatsApp  
- ✔️ Scales automatically as more circulars are added  
- ✔️ Can be maintained by non-technical staff  

---

## ⚠️ Potential Showstoppers

- Sensitive document privacy  
- Regional translation accuracy  
- Variations in document formats  
- Institutional resistance to AI systems  
- API cost scalability  

---

## ⭐ USP (Unique Selling Proposition)

- **First platform to combine multilingual Q&A + document compliance validation**  
- **Truly inclusive** for non-English-speaking students  
- **Low-code and highly scalable**  
- Self-improving system as new circulars are added  

---

## 💼 Business Model

### **Free Tier**
For small institutions  
- Multilingual chatbot  
- FAQ access  

### **Premium Tier**
For large universities & EdTech partners  
- Document validation  
- Admin dashboard  
- Analytics  
- Custom branding  

---

## 🛠️ Installation & Setup

```bash
# Clone repository
git clone https://github.com/manushwi/edubotix.git
cd edubotix

# Install dependencies
npm install

# Run development server
npm run dev
