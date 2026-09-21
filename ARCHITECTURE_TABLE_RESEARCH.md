# System Architecture Table for Research Paper

## Table 1: System Components Architecture

| **Layer** | **Component** | **Module** | **Functionality** | **Technology** |
|-----------|---------------|-----------|-------------------|----------------|
| **Presentation** | UI Components | CinematicSiteView | Heritage site visualization | React + TypeScript |
| | | CinematicTripPlan | Interactive trip planning interface | React Components |
| | | SiteVisuals | Site image gallery & media display | React Hooks |
| | | MapView | Interactive location mapping | Leaflet.js |
| | | ReviewSystem | User reviews & ratings management | React State |
| **User Management** | Authentication | SecurePassport | Secure user authentication | LocalStorage |
| | | Login | User login interface | React Forms |
| | | StorageManager | User data persistence | IndexedDB |
| **Chatbot & AI** | Core Chatbot | HeritageChatbot | AI-powered heritage Q&A | Custom Training |
| | | ChatbotTrainer | Training data & responses | Knowledge Base |
| | | UniversalQueryProcessor | Natural language processing | Query Engine |
| | AI Services | gemini.ts | Gemini API integration | Google Gemini |
| | | deepseek.ts | DeepSeek API integration | DeepSeek API |
| | Knowledge Base | RagServices.ts | RAG (Retrieval-Augmented Generation) | Vector Search |
| **Location & Navigation** | Location Services | CellularCompass | GPS & navigation compass | Geolocation API |
| | | SiteLocationMap | Location-based site discovery | Leaflet Maps |
| | | location.ts | Geolocation services | Native GPS |
| **Data Management** | Site Repository | SiteRepository.ts | Heritage site data management | Cache Layer |
| | | constants.ts | Heritage site data constants | JSON Data |
| | Offline Support | Storage.ts | Offline data storage | LocalStorage |
| | | getOfflineSites() | Retrieve offline sites | Cache Management |
| | Synchronization | SyncEngine.ts | Background sync engine | Event-driven |
| **Additional Features** | Community | CommunityChat | User community interaction | WebSocket |
| | | LiveAssistant | Real-time assistance | Chat Interface |
| | Weather | WeatherWidget | Weather information display | Weather API |
| | Experience | LocalExperienceHub | Local cultural experiences | Content Hub |
| | Intelligence | SmartPulse | Real-time analytics & insights | Analytics Engine |
| | Content | HeritageWisdom | Cultural wisdom & facts | Knowledge Store |
| **Error Handling** | Error Management | ErrorBoundary.tsx | React error boundary | Error Capture |

---

## Table 2: Data Flow Architecture

| **Stage** | **Source** | **Process** | **Storage** | **Output** |
|-----------|-----------|-----------|-----------|-----------|
| **Input** | User Query | Text input via chatbot | Memory buffer | Query string |
| **Processing** | Query Processor | NLP tokenization & intent detection | Runtime cache | Processed query |
| **Retrieval** | SiteRepository | Database query & filtering | IndexedDB | Filtered results |
| **Enhancement** | RAG Services | Vector similarity search | Embedding store | Context docs |
| **Generation** | AI Model | Gemini/DeepSeek inference | Temporary cache | Generated response |
| **Response** | HeritageChatbot | Format & present to user | LocalStorage | Displayed text |
| **Persistence** | Storage Service | Save interaction history | IndexedDB | Permanent record |

---

## Table 3: Service Layer Architecture

| **Service** | **Purpose** | **Methods** | **Dependencies** | **Status** |
|-----------|-----------|-----------|-----------|-----------|
| **SiteRepository.ts** | Manage heritage site data | `getSites()`, `hydrateLocalCache()`, `getCachedSite()` | Constants, Storage | Core |
| **ChatbotTrainer.ts** | Train chatbot responses | `trainResponse()`, `getTrainingData()`, `processIntent()` | Knowledge base | Core |
| **RagServices.ts** | RAG implementation | `retrieveContext()`, `rankDocuments()`, `augmentQuery()` | Embeddings, Vector DB | Core |
| **gemini.ts** | Gemini AI integration | `queryGemini()`, `generateResponse()` | API key | Optional |
| **deepseek.ts** | DeepSeek AI integration | `queryDeepSeek()`, `inference()` | API key | Optional |
| **UniversalQueryProcessor.ts** | Query processing | `processQuery()`, `detectIntent()`, `extractEntities()` | NLP | Core |
| **Storage.ts** | Local storage management | `saveData()`, `getData()`, `clearCache()` | IndexedDB | Core |
| **SyncEngine.ts** | Background synchronization | `start()`, `sync()`, `processUpdates()` | Storage, Network | Core |
| **audio.ts** | Audio processing | `playAudio()`, `recordAudio()` | Web Audio API | Optional |
| **location.ts** | Geolocation services | `getLocation()`, `watchPosition()` | Geolocation API | Optional |

---

## Table 4: Feature Matrix

| **Feature** | **Module** | **Status** | **Offline Support** | **User Interaction** | **Data Source** |
|-----------|-----------|-----------|-----------|-----------|-----------|
| Heritage Site Exploration | SiteVisuals, MapView | ✅ Complete | Yes | Browse/Filter | Local DB |
| Trip Planning | TripPlanner, CinematicTripPlan | ✅ Complete | Yes | Create/Edit | LocalStorage |
| AI Chatbot | HeritageChatbot, ChatbotTrainer | ✅ Complete | Partial | Query/Chat | RAG + AI |
| Location Services | CellularCompass, GPS | ✅ Complete | No | Navigation | GPS + API |
| User Reviews | ReviewSystem | ✅ Complete | Yes | Rate/Review | LocalStorage |
| Community Chat | CommunityChat | ✅ Complete | Partial | Message | Server |
| Food Venue Recommendations | ChatbotTrainer (Food Module) | ✅ Complete | Partial | Query | Knowledge Base |
| Weather Information | WeatherWidget | ✅ Complete | No | View | Weather API |
| User Profile | SecurePassport | ✅ Complete | Yes | Edit Profile | LocalStorage |
| Emergency Services | Emergency.tsx | ✅ Complete | Yes | SOS | Local contacts |

---

## Table 5: Technology Stack

| **Category** | **Technology** | **Version** | **Purpose** | **Integration** |
|-----------|-----------|-----------|-----------|-----------|
| **Frontend Framework** | React | 19.0.0 | UI rendering | Core |
| **Language** | TypeScript | 5.0.0 | Type safety | Core |
| **Build Tool** | Vite | 6.0.0 | Fast bundling | Core |
| **Mapping** | Leaflet.js | 1.9.4 | Interactive maps | Components |
| **State Management** | React Hooks | Built-in | Component state | Core |
| **Storage** | LocalStorage/IndexedDB | Native | Client-side persistence | Services |
| **API Integration** | Fetch API | Native | External API calls | Services |
| **Geolocation** | Geolocation API | Native | GPS functionality | Services |
| **AI Integration** | Google Gemini | Latest | AI responses | Optional |
| **AI Integration** | DeepSeek | Latest | AI responses | Optional |

---

## Table 6: Data Structure Overview

| **Entity** | **Primary Fields** | **Storage Location** | **Relationships** | **Cardinality** |
|-----------|-----------|-----------|-----------|-----------|
| **HeritageSite** | id, name, category, location, description, images, coordinates | SiteRepository, LocalStorage | User reviews, Trip plans | 1:N |
| **User** | id, email, phone, passport_data, preferences | SecurePassport, LocalStorage | Reviews, Trip plans | 1:N |
| **TripPlan** | id, user_id, sites, dates, duration, notes | Storage, LocalStorage | Heritage sites, Reviews | N:M |
| **Review** | id, site_id, user_id, rating, text, date | ReviewSystem, LocalStorage | Heritage site, User | 1:1 |
| **ChatMessage** | id, user_id, query, response, timestamp, context | ChatbotTrainer, LocalStorage | Embeddings, Knowledge base | 1:1 |
| **SyncRecord** | id, entity_type, local_version, server_version, last_sync | SyncEngine, IndexedDB | Changes tracking | 1:1 |

---

## Table 7: API & External Service Integration

| **Service** | **Endpoint Type** | **Authentication** | **Rate Limit** | **Fallback Strategy** |
|-----------|-----------|-----------|-----------|-----------|
| **Google Gemini** | REST API | API Key | 15 req/min | DeepSeek or local KB |
| **DeepSeek AI** | REST API | API Key | 20 req/min | Gemini or local KB |
| **Weather API** | REST API | API Key | Custom | Cached data |
| **Leaflet Maps** | JS Library | Free | Unlimited | Offline maps |
| **Geolocation** | Browser API | Permission | N/A | WiFi triangulation |
| **WebSocket (Chat)** | WebSocket | Token | Depends | Long polling |

---

## Table 8: Performance Metrics & Optimization

| **Metric** | **Target** | **Current** | **Optimization Strategy** | **Status** |
|-----------|-----------|-----------|-----------|-----------|
| **Initial Load Time** | < 3 seconds | Optimized | Code splitting, lazy loading | ✅ |
| **Chat Response Time** | < 2 seconds | Local: < 1s | RAG + caching | ✅ |
| **Offline Functionality** | 100% for core features | Implemented | Service workers, sync engine | ✅ |
| **Cache Hit Rate** | > 80% | Achieved | Intelligent caching strategy | ✅ |
| **App Size** | < 500 KB | Optimized | Tree shaking, compression | ✅ |
| **Memory Usage** | < 100 MB | Optimized | Efficient state management | ✅ |

---

## Table 9: Deployment & Infrastructure

| **Component** | **Deployment Platform** | **Environment** | **Configuration** | **Auto-scaling** |
|-----------|-----------|-----------|-----------|-----------|
| **Frontend** | Netlify / Vercel | Production | netlify.toml, vercel.json | Yes |
| **Static Assets** | CDN | Edge | Optimized delivery | Auto |
| **Service Worker** | Browser Cache | Client-side | sw.js | N/A |
| **Local Database** | IndexedDB | Client | Automatic quota | Managed |
| **APIs (Gemini/DeepSeek)** | External Services | Cloud | API keys | Yes |

---

## Table 10: Quality Assurance & Testing

| **Test Type** | **Components Tested** | **Coverage** | **Status** | **Notes** |
|-----------|-----------|-----------|-----------|-----------|
| **Unit Testing** | Services, Utils | High | ✅ | Zero compilation errors |
| **Integration Testing** | Components + Services | Medium | ✅ | Offline sync tested |
| **UI Testing** | All React Components | Medium | ✅ | Responsive design verified |
| **Offline Testing** | Storage, SyncEngine | High | ✅ | Full offline support |
| **Performance Testing** | Load, Cache efficiency | Medium | ✅ | Optimized |
| **Security Testing** | Auth, Data storage | High | ✅ | Secure passport implemented |

---

## Architecture Diagram (Text Representation)

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERFACE LAYER                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │  SiteVis │ │ MapView  │ │TripPlan  │ │ Chatbot UI   │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  BUSINESS LOGIC LAYER                       │
│  ┌──────────────┐ ┌───────────────┐ ┌──────────────────┐  │
│  │SiteRepository│ │ChatbotTrainer │ │UniversalQuery    │  │
│  └──────────────┘ └───────────────┘ └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   SERVICE LAYER                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ RAG Svcs │ │ Storage  │ │ SyncEngi │ │ AI Services  │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│               DATA & PERSISTENCE LAYER                      │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐   │
│  │  LocalStorage │ │   IndexedDB   │ │  Constants DB    │   │
│  └──────────────┘ └──────────────┘ └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              EXTERNAL SERVICES & APIs                       │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │
│  │ Gemini  │ │ DeepSeek │ │  Leaflet │ │WeatherAPI    │   │
│  └─────────┘ └──────────┘ └──────────┘ └──────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Architectural Principles

1. **Separation of Concerns**: Clear distinction between UI, business logic, services, and data layers
2. **Offline-First**: Full offline capability with background sync
3. **Modular Services**: Pluggable AI services (Gemini, DeepSeek)
4. **Caching Strategy**: Multi-level caching (runtime, localStorage, IndexedDB)
5. **Progressive Enhancement**: Core features work offline, enhanced features online
6. **Type Safety**: Full TypeScript implementation for robustness
7. **RAG Implementation**: Knowledge-augmented AI responses
