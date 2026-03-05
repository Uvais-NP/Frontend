# Job Portal - Complete Study Guide

## 📚 Project Overview
A **full-stack job portal** where two types of users interact:
1. **Job Seekers** - Browse, apply, and manage job applications
2. **Recruiters** - Post jobs and manage job listings

---

## 🛠️ Tech Stack

### **Frontend**
- **React 18** - UI library (makes components interactive)
- **Next.js 14** - React framework (handles routing & server-side features)
- **TypeScript** - Type-safe JavaScript (catches errors before running)
- **Tailwind CSS** - Utility-first CSS framework (pre-built styling classes)

### **Styling System**
- **CSS Variables** - Define colors globally (e.g., `--primary: #6366f1` = indigo)
- **Gradients** - Smooth color transitions (e.g., blue → pink)
- **Custom CSS** - Global utilities (buttons, cards, animations)
- **Responsive Design** - Works on mobile, tablet, desktop

### **State Management**
- **React Hooks (`useState`)** - Manage page state (form data, filters, favorites)
- **Local State** - Data stays in memory (resets on page refresh)

---

## 📄 Pages Breakdown

### **1️⃣ HOME PAGE** (`app/page.tsx`)
**What it does:** Landing page where users decide what to do

**Components:**
- `Welcome to JobHub` heading
- Brief description
- Two action buttons:
  - **Browse Jobs** → Links to `/jobs`
  - **Post a Job** → Links to `/recruiter`

**Useful for:**
- First impression
- Navigation hub
- SEO (search engine optimization)

**Tech used:**
- Flexbox (centering)
- Responsive text sizing (`text-5xl` on desktop, `text-6xl` on large screens)
- `section-title` class (gradient text)

---

### **2️⃣ JOBS PAGE** (`app/jobs/page.tsx`)
**What it does:** Shows all available jobs with search, filter, sorting, and favorites

**Features:**

#### **A. Search Bar**
- Search by job title or company name
- Real-time filtering (updates instantly)
- Example: Type "React" → shows React Developer jobs

#### **B. Filters**
- **Job Type**: Full-time, Remote, Hybrid
- **Location**: Remote, New York, San Francisco, Los Angeles
- **Sort By**: Recent, Most Applied, Rating
- **Clear Filters button** → Resets everything

#### **C. Job Cards** (Grid layout - 2 columns on desktop)
Each card shows:
- Job title & company name
- Job description (short version)
- Salary range (💰 Salary)
- Location (📍)
- Number of applicants (👥)
- Rating (⭐)
- Job badges: Type (Full-time) & Experience (2+ years)
- **Apply Now** button (green)
- **Details** button (outline)
- **❤️/🤍 Favorite button** (toggles on/off)

#### **D. Job Count & Favorites Counter**
- Shows: "Found 6 opportunities | Saved: 2"

**Useful for:**
- Job seekers finding opportunities
- Learning filtering/sorting logic
- Understanding component reusability

**State:**
```javascript
searchTerm: "" (what user types)
selectedType: "All" (job type filter)
selectedLocation: "All" (location filter)
sortBy: "Recent" (sort order)
favorites: [] (array of favorited job IDs)
```

**Tech used:**
- `.filter()` - Search & filter jobs
- `.sort()` - Order jobs by recent/salary/rating
- `.map()` - Loop through jobs and create cards
- `useState` - Manage all filters
- `grid grid-cols-2` - Two-column layout
- `.badge`, `.card`, `.btn-primary` - CSS utilities

**Sample Job Data:**
```javascript
{
  id: 1,
  title: "Senior Web Developer",
  company: "ABC Technologies",
  salary: "$60K - $80K",
  location: "New York, NY",
  type: "Full-time",
  experience: "3+ years",
  postedDays: 2,
  applicants: 24,
  rating: 4.5
}
```

---

### **3️⃣ PROFILE PAGE** (`app/profile/page.tsx`)
**What it does:** Job seeker's profile management and application history

**Sections:**

#### **A. Profile Completion Bar**
- Shows percentage (0-100%)
- Calculation: Count completed fields (name, email, phone, location, bio, social links, skills, experience, education)
- Motivates users to complete profile

#### **B. Profile Header**
- **Avatar** - First letter of name in gradient circle
- **Name** - Edit mode available
- **Edit Profile button** - Toggles edit mode
- When editing: Shows input fields for name, email, phone, location, bio

#### **C. Social Links** (Only visible when editing)
- LinkedIn URL
- GitHub URL

#### **D. Skills Section**
- Displays as colorful pills/badges
- Example: HTML, CSS, JavaScript, React, Node.js

#### **E. Work Experience**
- Company, Role, Duration, Description
- **+ Add** button to add new experience
- Example: "Junior Developer at StartUp XYZ (2022-Present)"

#### **F. Education**
- Degree, School, Year
- **+ Add** button to add new education
- Example: "Bachelor of CS from Tech University (2021)"

#### **G. Applied Jobs**
- Shows list of jobs user applied to
- Status: "Under Review", "Applied", "Rejected"
- Color-coded badges (blue, yellow, red)
- Information: Job title, company, application date

#### **H. Resume Section**
- Upload new resume (file input)
- Download resume button

**Tabs Navigation:**
- Centered pill buttons: Skills | Experience | Education | Applied | Resume
- Click tab → Smooth scroll to that section

**Useful for:**
- Learning profile management
- Understanding form editing (conditional rendering)
- Tab navigation with scroll anchors

**State:**
```javascript
isEditing: false (toggle edit mode)
profile: { name, email, phone, location, bio, linkedin, github, skills }
currentTab: 'Skills' (active tab)
showAddExperience: false
showAddEducation: false
```

**Tech used:**
- Conditional rendering (`isEditing ? <input /> : <p />`)
- `.map()` - Loop through experience, education, applied jobs
- Inline styles - Progress bar width calculation
- `id` attributes - Tab scroll anchors
- Element IDs: `skills`, `experience`, `education`, `applied-jobs`, `resume`

---

### **4️⃣ RECRUITER PAGE** (`app/recruiter/page.tsx`)
**What it does:** Recruiter tool to post jobs and manage postings

**Features:**

#### **A. Two Tabs**
- **📝 Post New Job** - Form to create job posting
- **📊 Posted Jobs** - List of all jobs posted (with count)

#### **B. Multi-Step Form (3 Steps)**
Displays at top:
```
[📝 Basic Info] → [📋 Details] → [✓ Review]
```
With progress bar showing completion

**Step 1: Basic Info**
- Job Title (required)
- Company Name (required)
- Location (required)
- Job Type dropdown (Full-time, Part-time, Contract, etc.)
- Experience Level dropdown (Entry, Junior, Mid, Senior, Lead)

**Step 2: Details**
- Salary Range (Min & Max)
- Job Description (5 rows textarea)
- Requirements (4 rows textarea)

**Step 3: Review & Publish**
- Benefits & Perks (textarea)
- Application Deadline (date picker)
- Review Summary (shows Title, Company, Location)
- **🚀 Publish Job** button

#### **C. Live Preview Panel** (Right side)
- Shows how job posting will look to job seekers
- Updates in real-time as you type
- Displays: Title, Company, Location, Job type badge, Experience badge, Salary

#### **D. Form Progress Tracker**
Shows which sections are complete:
- Basic Info: ✓ Done / In Progress
- Details: ✓ Done / Pending
- Review: Next

#### **E. Navigation Buttons**
- **← Previous** - Go back (disabled on step 1)
- **Next →** - Go forward (steps 1-2)
- **🚀 Publish Job** - Submit form (step 3)

#### **F. Success Message**
- After publishing: Green success notification
- Auto-hides after 2.5 seconds
- Message: "✓ Job posted successfully! Your job listing is now live and visible to candidates."

**Useful for:**
- Learning multi-step forms
- Understanding controlled inputs
- Real-time preview rendering
- Form validation & submission

**State:**
```javascript
activeTab: 'post' (post or posted)
step: 1 (current step 1-3)
formData: {
  jobTitle, companyName, location, jobType, salaryMin, salaryMax,
  experienceLevel, description, requirements, benefits, deadline
}
submitted: false (success message visibility)
postedJobs: [] (array of posted jobs)
```

**Tech used:**
- Controlled inputs - `value` and `onChange`
- Conditional rendering - Show step 1, 2, or 3 content
- Form submission - `handleSubmit` prevents default, saves data
- `.map()` - Loop through steps for progress indicator
- Progress calculation - `(step / 3) * 100`
- Dynamic styling - Button color changes based on `activeTab`

---

## 🎨 CSS & Design System

### **Color Palette**
```css
Primary (Indigo): #6366f1
Primary Dark: #4f46e5
Accent (Pink): #ec4899
Success (Green): #10b981
Warning (Amber): #f59e0b
Danger (Red): #ef4444
Background: #f8fafb (light) / #0f172a (dark)
Foreground: #1a202c (light) / #f1f5f9 (dark)
```

### **Key CSS Classes**

#### **.btn-primary** (Primary Button)
```css
background: linear-gradient(indigo → dark-indigo)
padding: 12px 28px
border-radius: 10px
font-weight: 600
shadow: 0 4px 15px rgba(99, 102, 241, 0.3)
hover: translate up 3px, shadow stronger
```

#### **.card** (Container Box)
```css
background: white
border-radius: 14px
padding: 28px
shadow: 0 2px 8px
hover: shadow stronger, move up 4px
transition: smooth (0.3s)
```

#### **.section-title** (Large Heading)
```css
font-size: 36px
font-weight: 800
background: linear-gradient(indigo → pink)
-webkit-background-clip: text
color: transparent (shows gradient)
letter-spacing: -0.5px
```

#### **.badge, .badge-primary, .badge-success**
```css
background: linear-gradient
text: colored
padding: 8px 12px
border-radius: 9999px (pill shape)
font-size: small
font-weight: semibold
```

---

## 🔄 How Data Flows

### **Jobs Page - Filter Flow:**
```
User types in search
  ↓
setSearchTerm() updates state
  ↓
filteredJobs re-calculates (filters by search, type, location)
  ↓
sortedJobs re-sorts (sorts by recent/salary/rating)
  ↓
.map() creates new card elements
  ↓
UI updates with filtered results
```

### **Profile Page - Edit Flow:**
```
User clicks "Edit Profile"
  ↓
setIsEditing(true)
  ↓
Input fields appear (conditional rendering)
  ↓
User types in inputs
  ↓
handleInputChange() updates profile state
  ↓
User clicks "Save"
  ↓
setIsEditing(false)
  ↓
Data displays as text (not editable)
```

### **Recruiter Page - Form Flow:**
```
User fills Step 1 (Basic Info)
  ↓
Clicks "Next →"
  ↓
setStep(2) → shows Step 2 form
  ↓
Fills Step 2 (Details)
  ↓
Clicks "Next →"
  ↓
setStep(3) → shows Step 3 (Review & Publish)
  ↓
Clicks "🚀 Publish Job"
  ↓
handleSubmit() saves to postedJobs array
  ↓
Success message shows, form resets after 2.5s
```

---

## 🎯 Key Concepts for Beginners

### **1. State Management**
Change what appears on screen without page refresh
```javascript
const [favorites, setFavorites] = useState([]);
// favorites = current value
// setFavorites = function to change value
```

### **2. Array Methods**
```javascript
.filter() - Remove items that don't match condition
.sort() - Order items (newest first, highest salary, etc.)
.map() - Create JSX for each item (loop through array)
.includes() - Check if item exists in array
```

### **3. Conditional Rendering**
Show/hide elements based on state
```javascript
{isEditing ? <input /> : <p>{value}</p>}
// If isEditing is true, show input
// If isEditing is false, show paragraph
```

### **4. Event Handlers**
Runs code when user interacts
```javascript
onChange={(e) => setSearchTerm(e.target.value)}
// When user types, update searchTerm
onClick={() => setFavorite(!favorite)}
// When user clicks, toggle favorite
```

### **5. Tailwind Classes**
Pre-built CSS without writing CSS
```
text-3xl → font-size: 1.875rem
font-bold → font-weight: bold
bg-indigo-600 → background-color: #4f46e5
hover:bg-indigo-700 → changes on mouse over
grid grid-cols-2 → 2-column layout
```

---

## ✨ Summary Table

| Page | Purpose | Main Feature | Users |
|------|---------|--------------|-------|
| Home | Landing page | Navigation | Everyone |
| Jobs | Browse opportunities | Search, Filter, Sort | Job Seekers |
| Profile | Manage profile & applications | Edit info, Track applications | Job Seekers |
| Recruiter | Post job openings | Multi-step form with preview | Recruiters |

---

## 🚀 How to Run & Test

```bash
# Start development server
npm run dev

# Visit in browser
http://localhost:3000
```

Then navigate:
- Home → Click "Browse Jobs" → Jobs page
- Home → Click "Post a Job" → Recruiter page
- In header nav → Click "/profile" → Profile page

---

## 💡 Learning Path

1. **Understand the flow:** Read Home → Jobs → Profile → Recruiter
2. **Study component structure:** How each page is divided into sections
3. **Learn state management:** How `useState` controls what's shown
4. **Practice array methods:** `.filter()`, `.sort()`, `.map()`
5. **Explore CSS:** How Tailwind classes make things look good

Good luck studying! 🎓
