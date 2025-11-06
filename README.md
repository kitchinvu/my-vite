# 📘 Frontend Development Guide

คู่มือสำหรับการเรียนรู้การพัฒนา Frontend ของระบบ Survey System (ฉบับง่าย)

---

## 📑 สารบัญ

1. [การติดตั้งระบบและ Dependencies](#1-การติดตั้งระบบและ-dependencies)
2. [โครงสร้างโปรเจ็ก](#2-โครงสร้างโปรเจ็ก)
3. [วิธีไล่ Code ทีละ Component](#3-วิธีไล่-code-ทีละ-component)
4. [การเชื่อมต่อกับ API](#4-การเชื่อมต่อกับ-api)
5. [วิธีสร้างหน้าจอใหม่](#5-วิธีสร้างหน้าจอใหม่)
6. [การ Debug และ Log](#6-การ-debug-และ-log)
7. [Best Practices](#7-best-practices)

---

## 1. การติดตั้งระบบและ Dependencies

### 📦 ติดตั้ง Dependencies

```bash
cd frontend
npm install
```

### 🔧 Dependencies ที่สำคัญ

จาก `package.json`:

```json
{
  "dependencies": {
    "react": "^18.2.0",              // UI Library หลัก
    "react-dom": "^18.2.0",          // สำหรับ render React ลง DOM
    "react-router-dom": "^6.20.0",   // จัดการ routing (เปลี่ยนหน้า)
    "axios": "^1.6.2"                // เรียก API
  },
  "devDependencies": {
    "vite": "^5.0.8",                // Build tool (เร็วกว่า webpack)
    "tailwindcss": "^3.3.6",         // CSS Framework (utility-first)
    "@vitejs/plugin-react": "^4.2.1" // Plugin React สำหรับ Vite
  }
}
```

### 🚀 คำสั่งที่ใช้บ่อย

```bash
# เริ่มต้น Development Server (port 3000)
npm run dev

# Build สำหรับ Production
npm run build

# ดู Preview ของ Production build
npm run preview
```

### 🌐 เปิดใช้งาน

หลัง `npm run dev` เสร็จ เปิดเบราว์เซอร์ที่:
```
http://localhost:3000
```

---

## 2. โครงสร้างโปรเจ็ก

### 📂 โครงสร้างไดเรกทอรี

```
frontend/
├── src/
│   ├── main.jsx               # 🚪 จุดเริ่มต้นของแอป (Entry Point)
│   ├── App.jsx                # 🗺️ ตัวจัดการ Routes ทั้งหมด
│   │
│   ├── components/            # 🧩 Component ที่ใช้ซ้ำได้
│   │   ├── Layout.jsx         # โครงสร้างหน้าเพจ (Header + Content + Footer)
│   │   ├── Header.jsx         # แถบเมนูด้านบน
│   │   ├── Footer.jsx         # ส่วนท้ายหน้าเพจ
│   │   └── OneTimeLinkModal.jsx  # Modal แสดงลิงก์ใช้ครั้งเดียว
│   │
│   ├── pages/                 # 📄 หน้าจอต่างๆ ของแอป
│   │   ├── Dashboard.jsx      # หน้าแสดงรายการแบบสอบถามทั้งหมด
│   │   ├── CreateSurvey.jsx   # หน้าสร้างแบบสอบถามใหม่
│   │   ├── EditSurvey.jsx     # หน้าแก้ไขแบบสอบถาม
│   │   ├── ViewResults.jsx    # หน้าดูผลลัพธ์แบบสอบถาม
│   │   ├── TakeSurvey.jsx     # หน้าทำแบบสอบถาม (สำหรับผู้ตอบ)
│   │   └── SurveyResult.jsx   # หน้าแสดงคะแนนหลังทำเสร็จ
│   │
│   ├── services/              # 🔌 เชื่อมต่อกับ Backend API
│   │   ├── api.js             # ตั้งค่า Axios instance + interceptors
│   │   ├── surveyService.js   # API สำหรับ Survey
│   │   ├── responseService.js # API สำหรับ Response
│   │   ├── tokenService.js    # API สำหรับ One-Time Token
│   │   └── uploadService.js   # API สำหรับ Upload รูปภาพ
│   │
│   ├── index.css              # Global CSS + TailwindCSS imports
│   └── ...
│
├── index.html                 # HTML Template หลัก
├── vite.config.js             # ตั้งค่า Vite (port 3000)
├── tailwind.config.js         # ตั้งค่า TailwindCSS (สีหลัก, theme)
├── package.json               # Dependencies
└── .gitignore
```

### 🔑 ไฟล์สำคัญ

| ไฟล์ | หน้าที่ |
|------|--------|
| `main.jsx` | จุดเริ่มต้น - render React app ลงใน DOM |
| `App.jsx` | กำหนด Routes ทั้งหมด |
| `Layout.jsx` | โครงสร้างหน้าเพจ (Header + Content + Footer) |
| `api.js` | ตั้งค่า axios + baseURL + interceptors |
| `vite.config.js` | ตั้งค่า dev server (port 3000) |
| `tailwind.config.js` | ตั้งค่าสีและ theme ของ TailwindCSS |

---

## 3. วิธีไล่ Code ทีละ Component

### 🚪 3.1 Entry Point: `main.jsx`

**จุดเริ่มต้นของแอป**

```jsx
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
```

**อธิบาย:**
- `ReactDOM.createRoot()` - สร้าง root สำหรับ React 18
- `<BrowserRouter>` - เปิดใช้งาน React Router (สำหรับเปลี่ยนหน้า)
- `<App />` - Component หลักของแอป
- `<React.StrictMode>` - เปิด dev mode เพื่อเช็คปัญหา

---

### 🗺️ 3.2 Router: `App.jsx`

**กำหนด Routes ทั้งหมด**

```jsx
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import CreateSurvey from './pages/CreateSurvey'
import EditSurvey from './pages/EditSurvey'
import ViewResults from './pages/ViewResults'
import TakeSurvey from './pages/TakeSurvey'
import SurveyResult from './pages/SurveyResult'

function App() {
  return (
    <Routes>
      {/* Routes with Layout (Header + Footer) */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="create" element={<CreateSurvey />} />
        <Route path="edit/:linkId" element={<EditSurvey />} />
        <Route path="results/:linkId" element={<ViewResults />} />
      </Route>

      {/* Routes without Layout */}
      <Route path="/s/:linkId" element={<TakeSurvey />} />
      <Route path="/result/:responseId" element={<SurveyResult />} />
    </Routes>
  )
}
```

**อธิบาย:**
- `<Route path="/" element={<Layout />}>` - Route แม่ที่มี Layout (Header + Footer)
- `<Route index element={<Dashboard />} />` - หน้าแรก (path = "/")
- `<Route path="edit/:linkId">` - `:linkId` คือ parameter (ดึงได้ด้วย `useParams()`)

**ตัวอย่าง URL:**
- `/` → Dashboard
- `/create` → CreateSurvey
- `/edit/abc123` → EditSurvey (linkId = "abc123")
- `/s/abc123` → TakeSurvey (ไม่มี Layout)

---

### 🏗️ 3.3 Layout: `Layout.jsx`

**โครงสร้างหน้าเพจ (Header + Content + Footer)**

```jsx
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />  {/* 🔥 ตรงนี้จะแสดง child route */}
      </main>

      <Footer />
    </div>
  )
}
```

**อธิบาย:**
- `<Outlet />` - จุดที่ child route จะมา render
- ถ้า URL = `/` → `<Outlet />` จะกลายเป็น `<Dashboard />`
- ถ้า URL = `/create` → `<Outlet />` จะกลายเป็น `<CreateSurvey />`

**TailwindCSS Classes:**
- `min-h-screen` - ความสูงขั้นต่ำเท่าจอ
- `flex flex-col` - จัด layout แนวตั้ง
- `flex-1` - main ขยายเต็มพื้นที่ว่าง (Footer อยู่ล่างสุด)

---

### 📊 3.4 Dashboard: `Dashboard.jsx`

**หน้าแสดงรายการแบบสอบถามทั้งหมด**

```jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { surveyService } from '../services/surveyService'

function Dashboard() {
  // State
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load surveys on component mount
  useEffect(() => {
    loadSurveys()
  }, [])

  const loadSurveys = async () => {
    try {
      setLoading(true)
      const response = await surveyService.getAll()
      setSurveys(response.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (linkId, title) => {
    if (!confirm(`ต้องการลบแบบสอบถาม "${title}" ใช่หรือไม่?`)) return

    try {
      await surveyService.delete(linkId)
      loadSurveys() // Reload list
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
    }
  }

  if (loading) return <div>กำลังโหลด...</div>
  if (error) return <div>เกิดข้อผิดพลาด: {error}</div>

  return (
    <div>
      <h1>แบบสอบถามทั้งหมด</h1>
      <Link to="/create">+ สร้างแบบสอบถามใหม่</Link>

      {surveys.length === 0 ? (
        <p>ยังไม่มีแบบสอบถาม</p>
      ) : (
        surveys.map((survey) => (
          <div key={survey._id}>
            <h3>{survey.title}</h3>
            <Link to={`/edit/${survey.linkId}`}>✏️ แก้ไข</Link>
            <Link to={`/results/${survey.linkId}`}>📊 ดูผลลัพธ์</Link>
            <button onClick={() => handleDelete(survey.linkId, survey.title)}>
              🗑️ ลบ
            </button>
          </div>
        ))
      )}
    </div>
  )
}
```

**แนวคิดสำคัญ:**

1. **State Management:**
```jsx
const [surveys, setSurveys] = useState([])  // เก็บรายการแบบสอบถาม
const [loading, setLoading] = useState(true)  // สถานะกำลังโหลด
```

2. **useEffect - ทำงานครั้งเดียวตอน mount:**
```jsx
useEffect(() => {
  loadSurveys()  // เรียกโหลดข้อมูล
}, [])  // [] = ทำงานแค่ครั้งแรกตอน component โหลด
```

3. **Conditional Rendering:**
```jsx
if (loading) return <div>กำลังโหลด...</div>
if (error) return <div>Error</div>
// ถ้าไม่มีทั้ง loading และ error → แสดงรายการ
```

4. **Array Mapping:**
```jsx
surveys.map((survey) => (
  <div key={survey._id}>...</div>
))
// วนลูป array แล้ว render แต่ละตัว (ต้องมี key)
```

5. **Event Handler:**
```jsx
<button onClick={() => handleDelete(survey.linkId, survey.title)}>
  ลบ
</button>
// ใช้ arrow function เพื่อส่ง parameters
```

---

### ✏️ 3.5 CreateSurvey: `CreateSurvey.jsx`

**หน้าสร้างแบบสอบถามใหม่**

```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { surveyService } from '../services/surveyService'

function CreateSurvey() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    timeLimit: 0,
    questions: [],
  })

  const addQuestion = (type) => {
    const newQuestion = {
      id: `q${Date.now()}`,
      type: type,  // 'text', 'multiple_choice', 'checkbox'
      question: '',
      options: [],
      correctAnswer: null,
    }
    setFormData({
      ...formData,
      questions: [...formData.questions, newQuestion]
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()  // ไม่ให้ form reload หน้า

    try {
      await surveyService.create(formData)
      alert('สร้างสำเร็จ!')
      navigate('/')  // กลับหน้า Dashboard
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        placeholder="ชื่อแบบสอบถาม"
      />

      <button type="button" onClick={() => addQuestion('text')}>
        + เพิ่มคำถามแบบ Text
      </button>

      <button type="submit">บันทึก</button>
    </form>
  )
}
```

**แนวคิดสำคัญ:**

1. **Controlled Form:**
```jsx
<input
  value={formData.title}  // React ควบคุมค่า
  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
/>
```

2. **Spread Operator (`...formData`):**
```jsx
setFormData({ ...formData, title: e.target.value })
// คัดลอก formData เดิมทั้งหมด + เปลี่ยนแค่ title
```

3. **useNavigate - เปลี่ยนหน้า:**
```jsx
const navigate = useNavigate()
navigate('/')  // ไปหน้า Dashboard
```

---

### 🔧 3.6 EditSurvey: `EditSurvey.jsx`

**หน้าแก้ไขแบบสอบถาม**

```jsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { surveyService } from '../services/surveyService'

function EditSurvey() {
  const { linkId } = useParams()  // ดึง linkId จาก URL
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    questions: [],
  })

  // โหลดข้อมูล survey เดิม
  useEffect(() => {
    loadSurvey()
  }, [linkId])

  const loadSurvey = async () => {
    try {
      const response = await surveyService.getByLinkId(linkId)
      setFormData({
        title: response.data.title,
        description: response.data.description || '',
        questions: response.data.questions || [],
      })
    } catch (err) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      await surveyService.update(linkId, formData)
      alert('บันทึกการแก้ไขสำเร็จ!')
      navigate('/')
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
    }
  }

  if (loading) return <div>กำลังโหลด...</div>

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
      />
      <button type="submit">บันทึกการแก้ไข</button>
    </form>
  )
}
```

**แนวคิดสำคัญ:**

1. **useParams - ดึง parameter จาก URL:**
```jsx
const { linkId } = useParams()
// URL = /edit/abc123 → linkId = "abc123"
```

2. **โหลดข้อมูลเดิม:**
```jsx
useEffect(() => {
  loadSurvey()  // โหลดข้อมูล survey ตาม linkId
}, [linkId])
```

3. **Update API:**
```jsx
await surveyService.update(linkId, formData)
// PUT /api/surveys/abc123
```

---

### 🔄 Flow สมบูรณ์: Dashboard → EditSurvey

```
1. Dashboard.jsx
   └─> คลิก <Link to={`/edit/${survey.linkId}`}>

2. React Router (App.jsx)
   └─> URL เปลี่ยนเป็น /edit/abc123
   └─> render <EditSurvey />

3. EditSurvey.jsx
   └─> const { linkId } = useParams()  // linkId = "abc123"
   └─> useEffect → loadSurvey()
   └─> surveyService.getByLinkId("abc123")
   └─> GET /api/surveys/abc123

4. Backend
   └─> ส่งข้อมูล survey กลับมา

5. EditSurvey.jsx
   └─> setFormData(response.data)
   └─> ฟอร์มแสดงข้อมูลเดิม

6. แก้ไขข้อมูล + กดปุ่ม "บันทึก"
   └─> handleSubmit()
   └─> surveyService.update(linkId, formData)
   └─> PUT /api/surveys/abc123

7. Backend
   └─> บันทึกลง MongoDB

8. EditSurvey.jsx
   └─> navigate('/')  // กลับหน้า Dashboard
```

---

## 4. การเชื่อมต่อกับ API

### 🔌 4.1 API Architecture

```
Component (Dashboard.jsx)
  ↓ เรียก
Service Layer (surveyService.js)
  ↓ ใช้
Axios Instance (api.js)
  ↓ HTTP Request
Backend API (Express.js)
```

---

### 🛠️ 4.2 ตั้งค่า Axios: `api.js`

```javascript
import axios from 'axios'

// ตั้งค่า baseURL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

// สร้าง axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request Interceptor - ทำงานก่อนส่ง request
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 ${config.method.toUpperCase()} ${config.url}`)
    // สามารถเพิ่ม auth token ที่นี่
    // config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
  }
)

// Response Interceptor - ทำงานหลังได้ response
api.interceptors.response.use(
  (response) => {
    console.log('✅ Response:', response.status)
    return response.data  // คืนแค่ data (ไม่ต้องใช้ response.data.data)
  },
  (error) => {
    const message = error.response?.data?.error || error.message
    console.error('❌ Response Error:', message)
    return Promise.reject(new Error(message))
  }
)

export default api
```

**แนวคิดสำคัญ:**

1. **baseURL** - ไม่ต้องเขียน `http://localhost:8080` ซ้ำทุกครั้ง
2. **Request Interceptor** - ทำงานก่อนส่ง request (เพิ่ม auth, logging)
3. **Response Interceptor** - ทำงานหลังได้ response (แปลง error, ดึง data)

---

### 📡 4.3 Service Layer: `surveyService.js`

```javascript
import api from './api'

export const surveyService = {
  // GET /api/surveys
  getAll: async () => {
    return await api.get('/api/surveys')
  },

  // GET /api/surveys/:linkId
  getByLinkId: async (linkId) => {
    return await api.get(`/api/surveys/${linkId}`)
  },

  // POST /api/surveys
  create: async (surveyData) => {
    return await api.post('/api/surveys', surveyData)
  },

  // PUT /api/surveys/:linkId
  update: async (linkId, surveyData) => {
    return await api.put(`/api/surveys/${linkId}`, surveyData)
  },

  // DELETE /api/surveys/:linkId
  delete: async (linkId) => {
    return await api.delete(`/api/surveys/${linkId}`)
  },
}
```

**ทำไมต้องมี Service Layer?**
- แยกการเรียก API ออกจาก Component
- เปลี่ยน API endpoint ได้ที่เดียว
- ใช้ซ้ำได้หลาย Component

---

### 🔗 4.4 ตัวอย่างการใช้งาน

```jsx
import { surveyService } from '../services/surveyService'

// GET - ดึงข้อมูลทั้งหมด
const response = await surveyService.getAll()
console.log(response.data)  // [{ _id: '...', title: '...' }]

// GET - ดึงข้อมูลตาม linkId
const response = await surveyService.getByLinkId('abc123')
console.log(response.data)  // { _id: '...', title: '...', questions: [...] }

// POST - สร้างใหม่
const newSurvey = {
  title: 'แบบสอบถามใหม่',
  description: 'คำอธิบาย',
  questions: []
}
const response = await surveyService.create(newSurvey)

// PUT - แก้ไข
const updatedData = { title: 'ชื่อใหม่', questions: [...] }
await surveyService.update('abc123', updatedData)

// DELETE - ลบ
await surveyService.delete('abc123')
```

---

### 🌊 4.5 Data Flow สมบูรณ์

```
1. Dashboard.jsx
   └─> loadSurveys()
   └─> await surveyService.getAll()

2. surveyService.js
   └─> return await api.get('/api/surveys')

3. api.js - Request Interceptor
   └─> console.log('🚀 GET /api/surveys')
   └─> ส่ง request ไปที่ http://localhost:8080/api/surveys

4. Backend (Express.js)
   └─> router.get('/api/surveys', surveyController.getAllSurveys)
   └─> ค้นหาใน MongoDB
   └─> ส่ง JSON กลับมา: { success: true, data: [...] }

5. api.js - Response Interceptor
   └─> console.log('✅ Response: 200')
   └─> return response.data  // { success: true, data: [...] }

6. surveyService.js
   └─> return { success: true, data: [...] }

7. Dashboard.jsx
   └─> setSurveys(response.data)
   └─> React render ใหม่ → แสดงรายการ
```

---

## 5. วิธีสร้างหน้าจอใหม่

### 📝 ขั้นตอนการสร้างหน้าจอ "MyProfile"

#### 5.1 สร้างไฟล์ Component

```bash
touch src/pages/MyProfile.jsx
```

```jsx
// src/pages/MyProfile.jsx
import { useState, useEffect } from 'react'

function MyProfile() {
  const [profile, setProfile] = useState({
    name: '',
    email: ''
  })

  useEffect(() => {
    // โหลดข้อมูล profile
    loadProfile()
  }, [])

  const loadProfile = async () => {
    // เรียก API ที่นี่
    setProfile({ name: 'John Doe', email: 'john@example.com' })
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">โปรไฟล์ของฉัน</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ชื่อ
          </label>
          <p className="text-lg">{profile.name}</p>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            อีเมล
          </label>
          <p className="text-lg">{profile.email}</p>
        </div>
      </div>
    </div>
  )
}

export default MyProfile
```

#### 5.2 เพิ่ม Route ใน `App.jsx`

```jsx
import MyProfile from './pages/MyProfile'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="create" element={<CreateSurvey />} />
        <Route path="profile" element={<MyProfile />} />  {/* เพิ่มบรรทัดนี้ */}
      </Route>
    </Routes>
  )
}
```

#### 5.3 เพิ่มลิงก์ใน Header

```jsx
// src/components/Header.jsx
<Link to="/profile" className="...">
  โปรไฟล์
</Link>
```

#### 5.4 เปิดหน้าจอใหม่

เปิดเบราว์เซอร์ที่ `http://localhost:3000/profile`

---

### 🎨 Template หน้าจอพื้นฐาน

```jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function MyNewPage() {
  // State
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const navigate = useNavigate()

  // Load data on mount
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)

      // TODO: เรียก API ที่นี่
      // const response = await myService.getData()
      // setData(response.data)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // TODO: บันทึกข้อมูล
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-red-800 font-semibold mb-2">เกิดข้อผิดพลาด</h3>
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          กลับหน้าหลัก
        </button>
      </div>
    )
  }

  // Main content
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        หัวข้อหน้า
      </h1>

      <div className="bg-white rounded-lg shadow p-6">
        {/* Content ที่นี่ */}
      </div>
    </div>
  )
}

export default MyNewPage
```

---

## 6. การ Debug และ Log

### 🐛 6.1 วิธี Debug

#### ใช้ `console.log`

```jsx
function Dashboard() {
  const [surveys, setSurveys] = useState([])

  const loadSurveys = async () => {
    console.log('🔍 เริ่มโหลดข้อมูล')

    const response = await surveyService.getAll()
    console.log('📦 Response:', response)
    console.log('📊 Data:', response.data)

    setSurveys(response.data)
    console.log('✅ โหลดเสร็จ, จำนวน:', response.data.length)
  }
}
```

#### ใช้ React DevTools

1. ติดตั้ง Chrome Extension: [React Developer Tools](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
2. เปิด DevTools (F12) → แท็บ "Components"
3. คลิก Component ที่ต้องการดู
4. ดู State, Props ได้ทันทีทางขวามือ

#### ใช้ debugger

```jsx
const loadSurveys = async () => {
  debugger  // จุดหยุด - เบราว์เซอร์จะหยุดตรงนี้

  const response = await surveyService.getAll()
  setSurveys(response.data)
}
```

---

### 📝 6.2 Log Patterns ที่ดี

```jsx
// ❌ แบบไม่ดี
console.log(data)

// ✅ แบบดี - มี label
console.log('📊 Survey Data:', data)

// ✅ แบบดี - แยกตาม level
console.log('ℹ️ Info:', info)
console.warn('⚠️ Warning:', warning)
console.error('❌ Error:', error)

// ✅ แบบดี - log object แบบ table
console.table(surveys)

// ✅ แบบดี - log เวลา
console.log(`⏱️ Loaded in ${Date.now() - startTime}ms`)

// ✅ แบบดี - group logs
console.group('🔍 Load Surveys')
console.log('Request:', linkId)
console.log('Response:', response)
console.groupEnd()
```

---

### 🔍 6.3 Debug ปัญหาที่พบบ่อย

#### ปัญหา: State ไม่อัพเดท

```jsx
// ❌ ผิด - แก้ไข state โดยตรง
surveys.push(newSurvey)  // React ไม่รู้ว่ามีการเปลี่ยนแปลง

// ✅ ถูก - สร้าง array ใหม่
setSurveys([...surveys, newSurvey])
```

#### ปัญหา: API ถูกเรียกซ้ำหลายครั้ง

```jsx
// ❌ ผิด - ไม่มี dependency array
useEffect(() => {
  loadSurveys()
})  // เรียกทุกครั้งที่ render

// ✅ ถูก - มี dependency array
useEffect(() => {
  loadSurveys()
}, [])  // เรียกแค่ครั้งเดียว
```

#### ปัญหา: CORS Error

```
Access to XMLHttpRequest at 'http://localhost:8080' from origin 'http://localhost:3000'
has been blocked by CORS policy
```

**แก้ไข:** ตั้งค่า CORS ที่ Backend (Express.js)
```javascript
// backend/src/index.js
const cors = require('cors')
app.use(cors())  // อนุญาตทุก origin
```

---

### 🛠️ 6.4 Browser DevTools

#### Network Tab - ดู API Requests

1. เปิด DevTools (F12) → แท็บ "Network"
2. Filter: XHR/Fetch
3. คลิก request → ดู Headers, Payload, Response

#### Console Tab - ดู Logs

1. เปิด DevTools (F12) → แท็บ "Console"
2. ดู console.log, error, warning ทั้งหมด

#### Application Tab - ดู Storage

1. เปิด DevTools (F12) → แท็บ "Application"
2. ดู Local Storage, Session Storage, Cookies

---

## 7. Best Practices

### 🏗️ 7.1 Component Design Patterns

#### ✅ แยก Component ให้เล็ก

```jsx
// ❌ แบบไม่ดี - component ใหญ่เกินไป
function Dashboard() {
  return (
    <div>
      {/* 500 บรรทัด... */}
    </div>
  )
}

// ✅ แบบดี - แยกเป็น component เล็กๆ
function Dashboard() {
  return (
    <div>
      <DashboardHeader />
      <SurveyList surveys={surveys} />
      <CreateButton />
    </div>
  )
}

function SurveyList({ surveys }) {
  return surveys.map(survey => (
    <SurveyCard key={survey._id} survey={survey} />
  ))
}
```

#### ✅ ใช้ Props สำหรับส่งข้อมูล

```jsx
// Parent Component
function Dashboard() {
  const [surveys, setSurveys] = useState([])
  return <SurveyList surveys={surveys} onDelete={handleDelete} />
}

// Child Component
function SurveyList({ surveys, onDelete }) {
  return surveys.map(survey => (
    <div key={survey._id}>
      <h3>{survey.title}</h3>
      <button onClick={() => onDelete(survey.linkId)}>ลบ</button>
    </div>
  ))
}
```

---

### 📁 7.2 File Naming Conventions

| ประเภทไฟล์ | Naming Convention | ตัวอย่าง |
|-----------|------------------|---------|
| Component | PascalCase | `Dashboard.jsx`, `SurveyCard.jsx` |
| Service | camelCase | `surveyService.js`, `api.js` |
| Utility | camelCase | `formatDate.js`, `validators.js` |
| Constant | UPPER_SNAKE_CASE | `API_CONFIG.js` |

---

### 🎯 7.3 State Management Best Practices

#### ✅ ตั้งชื่อ State ให้ชัดเจน

```jsx
// ❌ แบบไม่ดี
const [data, setData] = useState([])
const [flag, setFlag] = useState(false)

// ✅ แบบดี
const [surveys, setSurveys] = useState([])
const [isLoading, setIsLoading] = useState(false)
```

#### ✅ อย่าเก็บข้อมูลที่คำนวณได้ลง State

```jsx
// ❌ แบบไม่ดี
const [surveys, setSurveys] = useState([])
const [surveyCount, setSurveyCount] = useState(0)

useEffect(() => {
  setSurveyCount(surveys.length)  // ไม่จำเป็น
}, [surveys])

// ✅ แบบดี
const [surveys, setSurveys] = useState([])
const surveyCount = surveys.length  // คำนวณได้เลย
```

#### ✅ ใช้ Immutability

```jsx
// ❌ แบบไม่ดี - แก้ไข array/object โดยตรง
surveys[0].title = 'New Title'  // Mutate
setSurveys(surveys)  // React ไม่รู้ว่ามีการเปลี่ยนแปลง

// ✅ แบบดี - สร้างใหม่
const updatedSurveys = surveys.map((survey, index) =>
  index === 0 ? { ...survey, title: 'New Title' } : survey
)
setSurveys(updatedSurveys)
```

---

### 🔐 7.4 Error Handling

```jsx
const loadSurveys = async () => {
  try {
    setLoading(true)
    setError(null)  // clear error เดิม

    const response = await surveyService.getAll()
    setSurveys(response.data)

  } catch (err) {
    console.error('❌ Load Error:', err)
    setError(err.message)

  } finally {
    setLoading(false)  // ปิด loading ไม่ว่าจะสำเร็จหรือไม่
  }
}
```

---

### ♻️ 7.5 Code Reusability

#### สร้าง Custom Hook

```jsx
// src/hooks/useSurveys.js
import { useState, useEffect } from 'react'
import { surveyService } from '../services/surveyService'

export function useSurveys() {
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadSurveys()
  }, [])

  const loadSurveys = async () => {
    try {
      setLoading(true)
      const response = await surveyService.getAll()
      setSurveys(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { surveys, loading, error, reload: loadSurveys }
}

// ใช้งานใน Component
function Dashboard() {
  const { surveys, loading, error, reload } = useSurveys()

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      {surveys.map(survey => <SurveyCard key={survey._id} survey={survey} />)}
      <button onClick={reload}>รีเฟรช</button>
    </div>
  )
}
```

---

### 🎨 7.6 TailwindCSS Best Practices

#### ✅ ใช้ Utility Classes

```jsx
// ❌ แบบไม่ดี - เขียน CSS เอง
<div style={{ padding: '16px', backgroundColor: '#fff' }}>

// ✅ แบบดี - ใช้ Tailwind
<div className="p-4 bg-white">
```

#### ✅ สร้าง Reusable Component สำหรับสไตล์ที่ใช้บ่อย

```jsx
// src/components/Button.jsx
function Button({ children, variant = 'primary', onClick }) {
  const baseClasses = 'px-4 py-2 rounded font-medium transition-colors'
  const variantClasses = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700',
    secondary: 'bg-gray-200 text-gray-700 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  }

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]}`}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

// ใช้งาน
<Button variant="primary" onClick={handleSubmit}>บันทึก</Button>
<Button variant="danger" onClick={handleDelete}>ลบ</Button>
```

---

### 📦 7.7 Import Organization

```jsx
// ✅ เรียงลำดับ imports
// 1. External libraries
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

// 2. Services
import { surveyService } from '../services/surveyService'

// 3. Components
import Header from '../components/Header'
import Footer from '../components/Footer'

// 4. Styles (ถ้ามี)
import './Dashboard.css'
```

---

### 🚀 7.8 Performance Tips

#### ใช้ `key` ใน Lists

```jsx
// ❌ แบบไม่ดี
surveys.map(survey => <SurveyCard survey={survey} />)

// ✅ แบบดี
surveys.map(survey => <SurveyCard key={survey._id} survey={survey} />)
```

#### ใช้ React.memo สำหรับ Component ที่ render บ่อย

```jsx
import { memo } from 'react'

const SurveyCard = memo(function SurveyCard({ survey }) {
  return (
    <div>
      <h3>{survey.title}</h3>
    </div>
  )
})
```

#### หลีกเลี่ยงการสร้าง function ใหม่ใน render

```jsx
// ❌ แบบไม่ดี - สร้าง function ใหม่ทุก render
{surveys.map(survey => (
  <button onClick={() => handleDelete(survey.linkId)}>ลบ</button>
))}

// ✅ แบบดี - ใช้ useCallback
import { useCallback } from 'react'

const handleDelete = useCallback((linkId) => {
  // delete logic
}, [])
```

---

### 📝 7.9 Code Comments

```jsx
// ✅ แบบดี - อธิบาย "ทำไม" ไม่ใช่ "ทำอะไร"
// Reason: ต้อง delay 2 วินาทีเพื่อให้ user เห็น success message
setTimeout(() => {
  setCopied(false)
}, 2000)

// ❌ แบบไม่ดี - อธิบายสิ่งที่อ่าน code รู้อยู่แล้ว
// Set copied to false
setCopied(false)
```

---

### ✅ 7.10 Checklist ก่อน Commit

- [ ] ไม่มี `console.log` ที่ไม่จำเป็น
- [ ] ไม่มี hardcoded values (ควรใช้ config/env)
- [ ] มี error handling
- [ ] ใช้ TailwindCSS อย่างถูกต้อง
- [ ] Component ไม่เกิน 300 บรรทัด
- [ ] มี PropTypes หรือ TypeScript types (ถ้ามี)
- [ ] ทดสอบใน Browser แล้ว
- [ ] ไม่มี warning ใน console

---

## 🎓 สรุป

### หัวใจสำคัญของ React:
1. **Component-based** - แบ่งเป็นชิ้นเล็กๆ
2. **Declarative** - บอกว่าต้องการอะไร ไม่ใช่ทำอย่างไร
3. **State Management** - จัดการข้อมูลด้วย useState
4. **Side Effects** - จัดการด้วย useEffect
5. **Routing** - ใช้ React Router
6. **API Calls** - แยกเป็น Service Layer

### Learning Path ที่แนะนำ:
1. ✅ เข้าใจ main.jsx → App.jsx → Layout
2. ✅ ศึกษา Dashboard (GET data)
3. ✅ ศึกษา CreateSurvey (POST data)
4. ✅ ศึกษา EditSurvey (GET + PUT data)
5. ⏭️ ลองสร้างหน้าจอใหม่ด้วยตัวเอง
6. ⏭️ ศึกษา Advanced Topics (Context, useReducer, Custom Hooks)

---

## 📚 เอกสารอ้างอิง

- [React Official Docs](https://react.dev/)
- [React Router Docs](https://reactrouter.com/)
- [Axios Docs](https://axios-http.com/)
- [TailwindCSS Docs](https://tailwindcss.com/)
- [Vite Docs](https://vitejs.dev/)

---

**สร้างโดย:** Survey System Team
**อัพเดทล่าสุด:** 2025-01-XX
**เวอร์ชัน:** 1.0.0
