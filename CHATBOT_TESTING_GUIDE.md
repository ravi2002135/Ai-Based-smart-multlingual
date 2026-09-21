# Smart Heritage Tourism - Chatbot Testing Guide

## Quick Start

### Run the Application
```bash
npm run dev
```
Server starts at: **http://localhost:5174/**

---

## 🤖 Testing the Chatbot

### Access the Chatbot
1. Open the web app at http://localhost:5174/
2. Click on **"Heritage Guide"** or chatbot icon
3. Select your preferred language from dropdown (English, Hindi, Marathi, Tamil, etc.)
4. Type your question

---

## ✅ Test Queries by Category

### 1. **📍 Heritage Sites** (Should have high confidence)
```
Test Query: "Tell me about Taj Mahal"
Expected:
- ✓ Detailed information about architecture, history, entry info
- ✓ Source emoji: 📚 (heritage_kb) or 🔍 (rag_service)
- ✓ Confidence: 90-100%
- ✓ Related questions suggested

Test Query: "Describe the Golden Temple in Amritsar"
Expected:
- ✓ Information about architecture and significance
- ✓ High confidence (85%+)
```

### 2. **🧳 Trip Planning** (Medium-high confidence)
```
Test Query: "Best time to visit Varanasi?"
Expected:
- ✓ Seasonal information
- ✓ Source: 🔍 (rag_service) or 💬 (conversation)
- ✓ Confidence: 70-85%
- ✓ Suggestions for follow-up questions

Test Query: "How many days do I need for a heritage tour?"
Expected:
- ✓ Travel duration recommendations
- ✓ Medium confidence (60-75%)
```

### 3. **🍽️ Food & Cuisine** (Variable confidence)
```
Test Query: "What's the famous food in Agra?"
Expected:
- ✓ Local cuisine recommendations
- ✓ Source: 🔍 (rag_service) or 🌐 (api)
- ✓ Confidence: 50-70%

Test Query: "Tell me about South Indian cuisine"
Expected:
- ✓ Regional food information
- ✓ Medium confidence
```

### 4. **🌤️ Weather & Climate** (Medium confidence)
```
Test Query: "When's the best time to visit in terms of weather?"
Expected:
- ✓ Seasonal climate information
- ✓ Confidence: 65-80%
- ✓ Source: 🔍 or 🌐

Test Query: "What to pack for winter travel?"
Expected:
- ✓ Packing recommendations
- ✓ Medium confidence
```

### 5. **🚨 Emergency & Safety** (High confidence)
```
Test Query: "Emergency contacts in Delhi"
Expected:
- ✓ Police: 100
- ✓ Ambulance: 108
- ✓ Source: 📚 (heritage_kb)
- ✓ High confidence (90%+)

Test Query: "I'm lost, where can I get help?"
Expected:
- ✓ Helpful emergency guidance
- ✓ Related contacts
```

### 6. **🎭 Culture & Traditions** (Medium confidence)
```
Test Query: "What are the local traditions?"
Expected:
- ✓ Cultural information
- ✓ Source: 🔍 (rag_service)
- ✓ Confidence: 60-75%

Test Query: "Tell me about Diwali"
Expected:
- ✓ Festival description and significance
- ✓ Medium confidence
```

### 7. **✈️ Transportation** (Medium-high confidence)
```
Test Query: "How to reach Jaipur from Delhi?"
Expected:
- ✓ Transportation modes (train, bus, flight)
- ✓ Approximate distance/duration
- ✓ Confidence: 70-85%

Test Query: "What's the distance to Agra?"
Expected:
- ✓ Distance information
- ✓ Medium-high confidence
```

---

## 🔍 Expected Response Format

Every chatbot response should show:

```
[Answer Text]

💡 **Related questions you can ask:**
• Question option 1
• Question option 2
• Question option 3

📚 Source: heritage_kb | Confidence: ████░ 80%
```

### Response Format Breakdown:
- **Emoji Source**: 📚 (heritage_kb), 🔍 (rag_service), 🌐 (api), 💬 (conversation), ❓ (fallback)
- **Confidence Bar**: █ = 20%, ░ = empty space (max 5 blocks = 100%)
- **Suggestions**: 3 contextually relevant follow-up questions
- **Query Type Display**: Header shows "Processing: [heritage/travel/food/weather/emergency/culture/transport/general]"

---

## ⚠️ Error Handling Tests

### Test: Vague Query (Should show suggestions)
```
Query: "Tell me something"
Expected:
- ✓ Low confidence fallback (30-40%)
- ✓ Lists all 7 query types I can resolve
- ✓ Provides example questions for each type
```

### Test: Out-of-Scope Query (Should redirect)
```
Query: "Calculate 2+2"
Expected:
- ✓ Fallback response with suggestions
- ✓ Confidence: <30%
- ✓ "❓ (fallback)" source
```

### Test: Empty/Unclear (Should ask for clarification)
```
Query: "Hmm" or "?"
Expected:
- ✓ Suggestion message
- ✓ Examples of what I can help with
- ✓ Low confidence
```

---

## 🌍 Multilingual Testing

### Test Language Switching
1. Select **हिंदी (Hindi)** from dropdown
2. Ask: "ताज महल के बारे में बताएं" (Tell me about Taj Mahal in Hindi)
3. Expected: Response in Hindi with same format

### Supported Languages (11 total):
- 🇬🇧 English (en)
- 🇮🇳 Hindi (hi)
- 🇮🇳 Marathi (mr)
- 🇮🇳 Tamil (ta)
- 🇮🇳 Telugu (te)
- 🇮🇳 Bengali (bn)
- 🇮🇳 Kannada (kn)
- 🇮🇳 Gujarati (gu)
- 🇮🇳 Punjabi (pa)
- 🇮🇳 Odia (od)
- 🇮🇳 Assamese (as)

---

## 🐛 Debug Mode - Console Logging

### Enable Console Logs:
1. Open browser DevTools: **F12**
2. Go to **Console** tab
3. Type queries in chatbot
4. Watch console output

### Expected Console Output:
```
Query Classification: { 
  query: "Tell me about Taj Mahal", 
  type: "heritage", 
  confidence: 0.95 
}
Processing Heritage Query...
Heritage response found: 0.95
Final Response: { 
  source: "heritage_kb", 
  type: "heritage", 
  confidence: 0.95,
  answer: "...",
  suggestions: [...]
}
```

### What Each Log Means:
- **Query Classification**: Bot detected what type of query it is
- **Processing [Type] Query**: Searching through that database tier
- **Response found**: Successfully got answer from this source
- **Using Fallback**: All higher-priority sources returned no results
- **Empty response detected**: Response was null/undefined, using generic fallback

---

## 🎯 Confidence Scoring Guide

| Confidence | Display | Meaning |
|-----------|---------|---------|
| 90-100% | █████ | Exact or very close match |
| 70-89% | ████░ | Good match, reliable response |
| 50-69% | ███░░ | Moderate confidence, may need clarification |
| 30-49% | ██░░░ | Low confidence, educated guess |
| <30% | █░░░░ | Very low, using fallback suggestions |

---

## 📊 Query Pipeline Tiers

Each query goes through this pipeline (top to bottom):

### Tier 1: Heritage Knowledge Base
- **Priority**: Highest
- **Coverage**: 4 main sites (Taj Mahal, Golden Temple, Varanasi, Khajuraho)
- **Threshold**: 0.3 confidence
- **Result**: 📚 emoji if matched

### Tier 2: RAG Service
- **Priority**: High
- **Coverage**: Full HERITAGE_SITES database (all sites)
- **Threshold**: 0.5 confidence
- **Result**: 🔍 emoji if matched

### Tier 3: Chatbot Trainer
- **Priority**: Medium
- **Coverage**: 9 query types with pattern matching
- **Threshold**: 0.4 confidence
- **Result**: 💬 emoji if matched

### Tier 4: Wikipedia API
- **Priority**: Medium-Low
- **Coverage**: Any topic with external knowledge
- **Threshold**: 0.5 confidence
- **Result**: 🌐 emoji if matched

### Tier 5: Smart Fallback
- **Priority**: Lowest (always returns something)
- **Coverage**: Lists 7 resolvable query types with examples
- **Threshold**: N/A
- **Result**: ❓ emoji, <30% confidence

---

## ✨ Expected Features

### ✅ Should See:
- [x] Response with answer text
- [x] Source emoji (📚🔍🌐💬❓)
- [x] Confidence bar (█░) and percentage
- [x] 3 related question suggestions
- [x] Query type in header ("Processing: heritage", etc.)
- [x] Smooth scrolling to latest message
- [x] Language selector dropdown with 11 options
- [x] Clear chat button
- [x] Error handling with suggestions

### ❌ Should NOT See:
- [ ] "Undefined" or null values in response
- [ ] Responses with code blocks or technical jargon
- [ ] Suggestions that are identical to asked question
- [ ] Errors without helpful guidance
- [ ] Missing source emoji or confidence bar

---

## 🔧 Troubleshooting

### Issue: Chatbot not responding
**Solution:**
1. Check browser console (F12) for errors
2. Verify dev server is running (`npm run dev`)
3. Try refreshing the page
4. Check internet connection

### Issue: Low confidence on queries that should work
**Solution:**
1. Try more specific query: "Taj Mahal architecture" instead of "Taj Mahal"
2. Check console logs to see which tier is being hit
3. If using Wikipedia API, may need better network connection

### Issue: Language not changing
**Solution:**
1. Select language from dropdown
2. Type new question (same session may reuse previous language)
3. Refresh page and try again

### Issue: Suggestions not appearing
**Solution:**
1. This may indicate a very high or very low confidence response
2. Check console to see response structure
3. May be API rate limiting or timeout

---

## 📈 Success Criteria

✅ **Test Passed When:**
1. Chatbot responds to all 7 query types with different responses
2. Confidence bar changes based on query specificity
3. Source emoji varies (📚🔍🌐💬❓)
4. Suggestions are contextually relevant
5. Header shows correct query type
6. Error messages are helpful with examples
7. All 11 languages appear in dropdown
8. Language selection persists for that session

---

## 📝 Test Report Template

```
Date: [DATE]
Tester: [NAME]
Browser: [BROWSER VERSION]
Server: http://localhost:5174/

Query Type: Heritage Sites ✓ ✗
Query: "Tell me about Taj Mahal"
Expected Confidence: 80%+
Actual Confidence: ____%
Source: 📚 📚 🔍 🌐 💬 ❓
Suggestions Present: Yes / No
Error: [IF ANY]

Notes:
[OBSERVATIONS]
```

---

## 🚀 Next Steps

After testing, check:
- [ ] All 7 query types work
- [ ] Confidence scoring is reasonable
- [ ] Suggestions are relevant
- [ ] Error handling is helpful
- [ ] All 11 languages load correctly
- [ ] No console errors
- [ ] Performance is acceptable (responses in <3 seconds)

