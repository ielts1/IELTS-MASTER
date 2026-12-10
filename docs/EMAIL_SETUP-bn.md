# মক টেস্ট রেজাল্ট ইমেইল (ফ্রি — EmailJS)

মক টেস্ট শেষ হলে রেজাল্ট নিজে নিজে ইউজারের ইমেইলে যাবে। এর জন্য একবার সেটআপ:

1. https://www.emailjs.com এ ফ্রি অ্যাকাউন্ট (মাসে ২০০ ইমেইল ফ্রি)।
2. **Email Services → Add New Service → Gmail** → আপনার Gmail কানেক্ট করুন। *Service ID* কপি করুন।
3. **Email Templates → Create New Template**:
   - To Email: `{{to_email}}`
   - Subject: `{{subject}}`
   - Content (Source Code / HTML মোডে): `{{{message_html}}}`  ← তিনটা করে `{}` দিন
   - Save করে *Template ID* কপি করুন।
4. **Account → General** থেকে *Public Key* কপি করুন।
5. অ্যাডমিন প্যানেল → কনটেন্ট → **Mock Tests** → নিচের “রেজাল্ট ইমেইল” ঘরে ৩টা বসিয়ে সেভ করুন।

(Public Key গোপন কিছু নয়, এটা ব্রাউজারে থাকলে সমস্যা নেই।)
