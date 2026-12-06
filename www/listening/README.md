# Listening tests — কীভাবে যোগ করবেন

অ্যাপের Listening অংশ `www/listening/tests.js` ফাইল থেকে টেস্ট তালিকা পড়ে।
প্রতিটি টেস্টের জন্য একটা HTML পেজ (অডিও + প্রশ্ন সহ) আর একটা লাইন যোগ করলেই অ্যাপে দেখা যাবে।

```js
window.LISTENING_TESTS = [
  { title: "Test 1", sub: "Section 1–4", url: "listening/test-01.html" }
];
```
শুধু আপনার নিজের/লাইসেন্স করা বা বিনামূল্যে ব্যবহারের অনুমতি থাকা অডিও-প্রশ্ন ব্যবহার করুন।
