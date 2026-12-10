# Gemini প্রক্সি চালু করার ধাপ (Cloudflare, ফ্রি)

1. dash.cloudflare.com এ ফ্রি অ্যাকাউন্ট খুলুন।
2. Workers & Pages → Create → Create Worker → নাম দিন `ielts-ai` → Deploy।
3. Edit code চাপুন, সব মুছে `worker/gemini-proxy.js` এর পুরো লেখা পেস্ট করুন → Deploy।
4. Settings → Variables and Secrets → Add:
   - Type **Secret**, নাম `GEMINI_API_KEY`, মান = আপনার Gemini API key।
   - (ঐচ্ছিক) Type Text, নাম `ALLOW_ORIGIN`, মান `https://ieltsmaster.github.io`
5. Worker এর লিংকটা (https://ielts-ai.XXXX.workers.dev) আমাকে পাঠান। আমি অ্যাপে বসিয়ে দেব।

## ব্যাকআপ AI (Groq / OpenRouter / Cerebras)
Gemini-র কোটা শেষ বা সার্ভার ব্যস্ত হলে Worker নিজে থেকে নিচের ক্রমে চেষ্টা করে (শুধু লেখা, অডিও নয়)।
Cloudflare → Worker → Settings → Variables and Secrets-এ Secret হিসেবে দিন:
- `GROQ_API_KEY` (console.groq.com → API Keys, ফ্রি)
- `OPENROUTER_API_KEY` (openrouter.ai → Keys, ফ্রি মডেল)
- `CEREBRAS_API_KEY` (cloud.cerebras.ai, ফ্রি)
ঐচ্ছিক: `GROQ_MODEL`, `OPENROUTER_MODEL`, `CEREBRAS_MODEL` (মডেলের নাম বদলালে)।
তারপর worker/gemini-proxy.js-এর নতুন কোড Worker-এ Deploy করুন।
