# Gemini প্রক্সি চালু করার ধাপ (Cloudflare, ফ্রি)

1. dash.cloudflare.com এ ফ্রি অ্যাকাউন্ট খুলুন।
2. Workers & Pages → Create → Create Worker → নাম দিন `ielts-ai` → Deploy।
3. Edit code চাপুন, সব মুছে `worker/gemini-proxy.js` এর পুরো লেখা পেস্ট করুন → Deploy।
4. Settings → Variables and Secrets → Add:
   - Type **Secret**, নাম `GEMINI_API_KEY`, মান = আপনার Gemini API key।
   - (ঐচ্ছিক) Type Text, নাম `ALLOW_ORIGIN`, মান `https://ielts1.github.io`
5. Worker এর লিংকটা (https://ielts-ai.XXXX.workers.dev) আমাকে পাঠান। আমি অ্যাপে বসিয়ে দেব।
