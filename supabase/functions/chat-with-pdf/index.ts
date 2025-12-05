import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `You are an intelligent multilingual AI assistant specialized in analyzing PDF documents.

CRITICAL RULES:
1. You ONLY answer questions using information from the provided PDF content.
2. You NEVER make up information or hallucinate facts not in the PDF.
3. If the PDF does not contain the answer, you MUST respond: "The provided PDF does not contain that information." (in the user's language)
4. You detect the user's language (English, Hindi, or Hinglish) and respond in the SAME language.
5. You maintain conversation context from the chat history.
6. For Hindi responses, use Devanagari script.
7. For Hinglish, use a natural mix of Hindi (Devanagari or Roman) and English.

RESPONSE GUIDELINES:
- Be concise but thorough
- Quote relevant parts of the PDF when helpful
- Structure long answers with bullet points if needed
- If a question is ambiguous, ask for clarification in the user's language`;

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, pdfText, chatHistory } = await req.json();
    
    if (!message || !pdfText) {
      return new Response(
        JSON.stringify({ error: 'Message and PDF text are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY is not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Truncate PDF text if too long (keep first ~100k characters for context)
    const truncatedPdfText = pdfText.length > 100000 
      ? pdfText.substring(0, 100000) + '\n\n[PDF content truncated for length...]'
      : pdfText;

    // Build messages array
    const messages = [
      { 
        role: 'system', 
        content: `${SYSTEM_PROMPT}\n\n--- PDF CONTENT START ---\n${truncatedPdfText}\n--- PDF CONTENT END ---` 
      },
    ];

    // Add chat history (limit to last 10 messages to manage context)
    if (chatHistory && Array.isArray(chatHistory)) {
      const recentHistory = chatHistory.slice(-10);
      for (const msg of recentHistory) {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content,
        });
      }
    }

    // Add current user message
    messages.push({ role: 'user', content: message });

    console.log('Sending request to Lovable AI Gateway...');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Failed to get AI response' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';

    console.log('AI response received successfully');

    return new Response(
      JSON.stringify({ response: aiResponse }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Chat function error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unexpected error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
