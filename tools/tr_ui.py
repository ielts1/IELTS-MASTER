"""English UI strings for the static index.html (reading material like vocabulary meanings stays Bengali)."""
INDEX=[
("আপনার নাম","Your name"),("খুঁজুন","Search"),("আপনার লক্ষ্য","Your goal"),("প্র্যাকটিসের ভিত্তিতে","Based on practice"),
("নিচের সংখ্যাগুলো নমুনা। আসল অ্যাপে শুধু আপনার সেভ করা রেকর্ড দেখাবে।","The numbers below are samples. The real app shows only your saved records."),
("সংখ্যাগুলো নমুনা; আসল অ্যাপে শুধু আপনার সেভ করা রেকর্ড থেকে আসবে।","Numbers are samples; the real app uses only your saved records."),
(" বাকি"," left"),("চালিয়ে যান","Continue"),("চারটি মডিউল","Four modules"),("সব দেখুন","View all"),
("Listening, Reading, Writing, Speaking: চারটা একসাথে, পরীক্ষার নিয়মে।","Listening, Reading, Writing, Speaking: all four together, under exam rules."),
("আপনার সব চেষ্টা","All your attempts"),("📅 তারিখ বেছে নিন","📅 Pick dates"),
("দক্ষতা গড়ুন, তারপর টেস্ট দিন","Build skills, then take tests"),
("Answer building, Part 1–3 প্রস্তুতি, উচ্চারণ শুনে শুনে শেখা।","Answer building, Part 1–3 preparation, learn pronunciation by listening."),
("শুরু করুন","Get started"),("Spelling Practice সহ","with Spelling Practice"),("Synonyms ও structure বদল","Synonyms and structure changes"),
("Simple থেকে Complex","Simple to Complex"),("Topic অনুযায়ী শব্দ","Words by topic"),("ধাপে ধাপে গ্রামার","Step-by-step grammar"),
("Writing ও Speaking আইডিয়া","Writing and Speaking ideas"),("আপনার সর্বশেষ লেসন","Your latest lesson"),("· ৬০% শেষ","· 60% done"),
("Full Test মোডে অডিও একবারই চলবে, Practice মোডে আবার শোনা যায়।","In Full Test mode the audio plays once; in Practice mode you can replay it."),
("‹ আগে","‹ Prev"),("পরের ›","Next ›"),
("মডিউল বেছে নিন","Choose a module"),(">সব<",">All<"),("Section অনুযায়ী ও Full Test","By section and Full Test"),
("Task 1 ও Task 2 · AI ফিডব্যাক","Task 1 and Task 2 · AI feedback"),
("চারটা মডিউল একসাথে, পরীক্ষার নিয়মে টাইমার সহ।","All four modules together with exam timer."),
("AI পার্টনারের সাথে কথা বলুন","Talk with your AI partner"),("Gemini দিয়ে সাথে সাথে ফিডব্যাক","Instant feedback with Gemini"),("চালান","Start"),
("শেষ ৮ সপ্তাহ","Last 8 weeks"),("সময় (সপ্তাহ)","Time (weeks)"),(">টেস্ট<",">Tests<"),("মডিউল অনুযায়ী","By module"),("শক্তিশালী","Strong"),("দুর্বল","Weak"),
("(নমুনা টেক্সট – টেক্সট সিলেক্ট করে হাইলাইট করা যায়)","(sample text – select text to highlight it)"),
("প্রোফাইল","Profile"),(">নাম<",">Name<"),(">অ্যাপ<",">App<"),(">ভাষা<",">Language<"),("বাংলা / English","English"),("AI ফিডব্যাক চালু","AI feedback on"),(">ডেটা<",">Data<"),
("তাৎক্ষণিক ফিডব্যাক","Instant feedback"),("টিপ: ‘because’ ছাড়াও ‘since’, ‘as’ ব্যবহার করুন।","Tip: besides ‘because’, use ‘since’ and ‘as’."),
("রেকর্ড হচ্ছে… থামাতে ট্যাপ করুন","Recording… tap to stop"),
("মূল প্রশ্নের উত্তর আছে, কিন্তু উদাহরণ আরও পরিষ্কার হতে পারে।","The main question is answered, but examples could be clearer."),
("অনুচ্ছেদ গোছানো, linking words একটু বেশি পুনরাবৃত্ত।","Well-organised paragraphs; linking words are a bit repetitive."),
("শব্দভান্ডার সীমিত; paraphrase বাড়ান।","Limited vocabulary; paraphrase more."),("Complex sentence আছে, কিছু article ভুল।","Has complex sentences, some article mistakes."),
("এটি AI-এর অনুমান, অফিসিয়াল IELTS স্কোর নয়। আপনার Gemini API key দিয়ে কাজ করে।","This is an AI estimate, not an official IELTS score."),
("AI ফিডব্যাক নিন","Get AI feedback"),("শুনুন","Listen"),("‹ ফিরে যান","‹ Back"),
(" মি."," min"),(" ঘ. "," h "),("ডিসে.","Dec"),("জানু","Jan"),(" দিন"," days"),
]
DIG=str.maketrans('০১২৩৪৫৬৭৮৯','0123456789')
def translate(h):
    for a,b in sorted(INDEX,key=lambda x:-len(x[0])):h=h.replace(a,b)
    return h.translate(DIG)
