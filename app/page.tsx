'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TooltipProvider } from '@/components/ui/tooltip'
import {
  FiHome, FiUsers, FiList, FiCalendar, FiSettings, FiBell, FiUser,
  FiPlus, FiChevronDown, FiChevronRight, FiChevronLeft, FiMail,
  FiClock, FiCheck, FiX, FiSearch, FiTrendingUp,
  FiTrendingDown, FiSend, FiRefreshCw, FiChevronUp, FiAlertCircle,
  FiEdit, FiMenu, FiArrowUp, FiArrowDown
} from 'react-icons/fi'

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const AGENT_IDS = {
  RECRUITMENT_COORDINATOR: '69932d7865a6fa76cd617180',
  HIRING_MANAGER_NOTIFIER: '69932dae4451bf9cf4bb5753',
  CANDIDATE_FOLLOWUP: '69932daec1e19e61c2993dfa',
}

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'Product', 'Design', 'HR', 'Finance', 'Operations']

const MEETING_DURATIONS = [
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '60 minutes' },
  { value: '90', label: '90 minutes' },
]

const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '35 29% 95%',
  '--foreground': '30 22% 14%',
  '--card': '35 29% 92%',
  '--card-foreground': '30 22% 14%',
  '--primary': '27 61% 26%',
  '--primary-foreground': '35 29% 98%',
  '--secondary': '35 20% 88%',
  '--secondary-foreground': '30 22% 14%',
  '--accent': '43 75% 38%',
  '--accent-foreground': '35 29% 98%',
  '--muted': '35 15% 85%',
  '--muted-foreground': '30 20% 45%',
  '--border': '27 61% 26%',
  '--destructive': '0 84% 60%',
  '--ring': '27 61% 26%',
  '--radius': '0.5rem',
  '--sidebar-background': '35 25% 90%',
  '--sidebar-primary': '27 61% 26%',
}

// ─── TYPES ───────────────────────────────────────────────────────────────────

type ViewType = 'dashboard' | 'jobSetup' | 'shortlist' | 'interviews' | 'settings'

interface ShortlistedCandidate {
  candidate_name: string
  candidate_email: string
  overall_score: number
  skills_match_percent: number
  experience_score: number
  education_fit: number
  cultural_fit: number
  strengths: string[]
  gaps: string[]
  summary: string
  selection_rationale: string
}

interface RejectedCandidate {
  candidate_name: string
  overall_score: number
  rejection_reason: string
}

interface RecruitmentResult {
  shortlisted_candidates: ShortlistedCandidate[]
  rejected_candidates: RejectedCandidate[]
  total_candidates_fetched: number
  total_analyzed: number
  total_shortlisted: number
  threshold_used: number
  pipeline_status: string
}

interface TimeSlot {
  date: string
  start_time: string
  end_time: string
}

interface NotifierResult {
  email_sent: boolean
  email_recipient: string
  email_subject: string
  candidates_included: number
  available_slots: TimeSlot[]
  notification_status: string
}

interface ContactedCandidate {
  candidate_name: string
  candidate_email: string
  email_sent: boolean
  proposed_slots: TimeSlot[]
}

interface FollowupResult {
  emails_sent: number
  candidates_contacted: ContactedCandidate[]
  calendar_events_created: number
  followup_status: string
}

interface JobRole {
  id: string
  title: string
  department: string
  description: string
  weights: { skills: number; experience: number; education: number; cultural: number }
  threshold: number
  topN: number
  createdAt: string
  status: 'draft' | 'analyzing' | 'analyzed' | 'notified' | 'scheduled'
  recruitmentResult?: RecruitmentResult
  notifierResult?: NotifierResult
  followupResult?: FollowupResult
}

interface StatusMessage {
  type: 'success' | 'error' | 'info'
  text: string
}

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────

const SAMPLE_SHORTLISTED: ShortlistedCandidate[] = [
  {
    candidate_name: 'Priya Sharma',
    candidate_email: 'priya.sharma@email.com',
    overall_score: 92,
    skills_match_percent: 95,
    experience_score: 88,
    education_fit: 90,
    cultural_fit: 94,
    strengths: ['Expert in React and TypeScript', 'Led teams of 8+ engineers', '5 years at top-tier companies', 'Strong system design skills'],
    gaps: ['Limited experience with Go', 'No formal ML background'],
    summary: 'Senior full-stack engineer with deep React expertise, proven leadership, and strong cultural alignment. Ideal for a senior engineering role.',
    selection_rationale: 'Top overall score with exceptional skills match and cultural alignment. Leadership experience makes her a strong fit for the team lead track.',
  },
  {
    candidate_name: 'Marcus Chen',
    candidate_email: 'marcus.chen@email.com',
    overall_score: 87,
    skills_match_percent: 90,
    experience_score: 85,
    education_fit: 82,
    cultural_fit: 91,
    strengths: ['Strong backend architecture skills', 'Published open-source projects', 'Excellent communication', 'AWS certified'],
    gaps: ['Less frontend experience', 'Prefers remote-first culture'],
    summary: 'Backend-focused engineer with strong architecture skills and open-source contributions. Communicates exceptionally well.',
    selection_rationale: 'Strong technical depth and communication skills. AWS certification adds immediate value for cloud migration initiatives.',
  },
  {
    candidate_name: 'Aisha Patel',
    candidate_email: 'aisha.patel@email.com',
    overall_score: 84,
    skills_match_percent: 82,
    experience_score: 86,
    education_fit: 88,
    cultural_fit: 80,
    strengths: ['MS in Computer Science from Stanford', 'Data pipeline expertise', 'Cross-functional collaboration', 'Agile methodology champion'],
    gaps: ['Newer to production React', 'Shorter tenure at previous roles'],
    summary: 'Data-oriented engineer with strong educational background and cross-functional experience. Brings analytical rigor to the team.',
    selection_rationale: 'Strong educational foundation and data engineering skills complement the existing team. Cross-functional experience is a plus for product-oriented roles.',
  },
  {
    candidate_name: 'James O\'Brien',
    candidate_email: 'james.obrien@email.com',
    overall_score: 79,
    skills_match_percent: 78,
    experience_score: 80,
    education_fit: 75,
    cultural_fit: 83,
    strengths: ['Full-stack generalist', 'Startup experience', 'Product-minded engineering', 'Quick learner'],
    gaps: ['No formal CS degree', 'Limited enterprise experience', 'Needs mentorship on architecture'],
    summary: 'Versatile generalist with strong product sense and startup agility. Would thrive in a fast-paced, ownership-driven environment.',
    selection_rationale: 'Product-minded approach and startup experience bring valuable perspective. Strong cultural fit compensates for lower technical scores.',
  },
]

const SAMPLE_REJECTED: RejectedCandidate[] = [
  { candidate_name: 'Derek Wilson', overall_score: 52, rejection_reason: 'Skills match below threshold. Limited relevant experience in required technology stack.' },
  { candidate_name: 'Sarah Kim', overall_score: 61, rejection_reason: 'Education fit below minimum. Experience primarily in unrelated domain.' },
  { candidate_name: 'Tom Martinez', overall_score: 48, rejection_reason: 'Overall score significantly below threshold. Gaps in critical areas.' },
]

const SAMPLE_RECRUITMENT_RESULT: RecruitmentResult = {
  shortlisted_candidates: SAMPLE_SHORTLISTED,
  rejected_candidates: SAMPLE_REJECTED,
  total_candidates_fetched: 24,
  total_analyzed: 18,
  total_shortlisted: 4,
  threshold_used: 70,
  pipeline_status: 'Completed successfully',
}

const SAMPLE_NOTIFIER_RESULT: NotifierResult = {
  email_sent: true,
  email_recipient: 'hiring.manager@company.com',
  email_subject: 'SmartHire: Top Candidates for Senior Software Engineer',
  candidates_included: 4,
  available_slots: [
    { date: '2026-02-20', start_time: '10:00 AM', end_time: '11:00 AM' },
    { date: '2026-02-20', start_time: '2:00 PM', end_time: '3:00 PM' },
    { date: '2026-02-21', start_time: '9:00 AM', end_time: '10:00 AM' },
    { date: '2026-02-21', start_time: '3:00 PM', end_time: '4:00 PM' },
  ],
  notification_status: 'Email sent successfully. Calendar slots retrieved.',
}

const SAMPLE_FOLLOWUP_RESULT: FollowupResult = {
  emails_sent: 4,
  candidates_contacted: [
    { candidate_name: 'Priya Sharma', candidate_email: 'priya.sharma@email.com', email_sent: true, proposed_slots: [{ date: '2026-02-20', start_time: '10:00 AM', end_time: '11:00 AM' }] },
    { candidate_name: 'Marcus Chen', candidate_email: 'marcus.chen@email.com', email_sent: true, proposed_slots: [{ date: '2026-02-20', start_time: '2:00 PM', end_time: '3:00 PM' }] },
    { candidate_name: 'Aisha Patel', candidate_email: 'aisha.patel@email.com', email_sent: true, proposed_slots: [{ date: '2026-02-21', start_time: '9:00 AM', end_time: '10:00 AM' }] },
    { candidate_name: 'James O\'Brien', candidate_email: 'james.obrien@email.com', email_sent: true, proposed_slots: [{ date: '2026-02-21', start_time: '3:00 PM', end_time: '4:00 PM' }] },
  ],
  calendar_events_created: 4,
  followup_status: 'All candidates contacted and calendar events created.',
}

const SAMPLE_JOB_ROLES: JobRole[] = [
  {
    id: 'role-1',
    title: 'Senior Software Engineer',
    department: 'Engineering',
    description: 'We are looking for a senior software engineer with 5+ years of experience in React, TypeScript, and cloud infrastructure...',
    weights: { skills: 35, experience: 25, education: 20, cultural: 20 },
    threshold: 70,
    topN: 5,
    createdAt: '2026-02-14',
    status: 'analyzed',
    recruitmentResult: SAMPLE_RECRUITMENT_RESULT,
    notifierResult: SAMPLE_NOTIFIER_RESULT,
    followupResult: SAMPLE_FOLLOWUP_RESULT,
  },
  {
    id: 'role-2',
    title: 'Product Manager',
    department: 'Product',
    description: 'Seeking a product manager with strong technical background and experience in B2B SaaS...',
    weights: { skills: 30, experience: 30, education: 15, cultural: 25 },
    threshold: 65,
    topN: 5,
    createdAt: '2026-02-12',
    status: 'draft',
  },
]

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function generateId(): string {
  return 'id-' + Math.random().toString(36).slice(2, 11)
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-700'
  if (score >= 60) return 'text-amber-700'
  return 'text-red-700'
}

function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-green-100 text-green-800 border-green-300'
  if (score >= 60) return 'bg-amber-100 text-amber-800 border-amber-300'
  return 'bg-red-100 text-red-800 border-red-300'
}

function getStatusPillColor(status: string): string {
  switch (status) {
    case 'analyzed': return 'bg-green-100 text-green-800 border-green-300'
    case 'notified': return 'bg-blue-100 text-blue-800 border-blue-300'
    case 'scheduled': return 'bg-purple-100 text-purple-800 border-purple-300'
    case 'analyzing': return 'bg-amber-100 text-amber-800 border-amber-300'
    default: return 'bg-gray-100 text-gray-700 border-gray-300'
  }
}

function parseAgentResponse(rawResult: unknown): Record<string, unknown> {
  let parsed = rawResult
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      const jsonMatch = (parsed as string).match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try { parsed = JSON.parse(jsonMatch[0]) } catch { parsed = {} }
      } else {
        parsed = {}
      }
    }
  }
  if (typeof parsed === 'object' && parsed !== null) {
    return parsed as Record<string, unknown>
  }
  return {}
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// ─── INLINE COMPONENTS ───────────────────────────────────────────────────────

function StatusBanner({ message, onDismiss }: { message: StatusMessage | null; onDismiss: () => void }) {
  if (!message) return null
  const bgClass = message.type === 'success'
    ? 'bg-green-50 border-green-300 text-green-800'
    : message.type === 'error'
    ? 'bg-red-50 border-red-300 text-red-800'
    : 'bg-blue-50 border-blue-300 text-blue-800'

  return (
    <div className={`flex items-center justify-between px-4 py-3 rounded-lg border ${bgClass} mb-4`}>
      <div className="flex items-center gap-2">
        {message.type === 'success' && <FiCheck className="w-4 h-4" />}
        {message.type === 'error' && <FiAlertCircle className="w-4 h-4" />}
        {message.type === 'info' && <FiAlertCircle className="w-4 h-4" />}
        <span className="text-sm font-medium">{message.text}</span>
      </div>
      <button onClick={onDismiss} className="p-1 hover:opacity-70 transition-opacity">
        <FiX className="w-4 h-4" />
      </button>
    </div>
  )
}

function ScoreBar({ label, value, max }: { label: string; value: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, value))
  const barColor = pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className={`font-semibold ${getScoreColor(pct)}`}>{pct}{max ? `/${max}` : '%'}</span>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function SkeletonLoader() {
  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-32 w-full rounded-lg" />
      <div className="grid grid-cols-4 gap-4">
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
        <Skeleton className="h-20 rounded-lg" />
      </div>
      <Skeleton className="h-48 w-full rounded-lg" />
      <div className="space-y-3">
        {[1, 2, 3].map(n => (
          <Skeleton key={n} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}

function AgentInfoPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: AGENT_IDS.RECRUITMENT_COORDINATOR, name: 'Recruitment Coordinator', purpose: 'Orchestrates resume fetch, analysis, and shortlisting' },
    { id: AGENT_IDS.HIRING_MANAGER_NOTIFIER, name: 'Hiring Manager Notifier', purpose: 'Sends candidate profiles via email, checks calendar' },
    { id: AGENT_IDS.CANDIDATE_FOLLOWUP, name: 'Candidate Follow-Up', purpose: 'Emails candidates with interview times, books calendar' },
  ]

  return (
    <Card className="border-border/50">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">AI Agents</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 space-y-2">
        {agents.map(agent => (
          <div key={agent.id} className={`flex items-center gap-2 p-2 rounded-md text-xs transition-colors ${activeAgentId === agent.id ? 'bg-primary/10 border border-primary/30' : ''}`}>
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/40'}`} />
            <div className="min-w-0">
              <p className="font-medium truncate">{agent.name}</p>
              <p className="text-muted-foreground truncate">{agent.purpose}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────

function AppSidebar({
  currentView,
  setCurrentView,
  collapsed,
  setCollapsed,
  activeAgentId,
}: {
  currentView: ViewType
  setCurrentView: (v: ViewType) => void
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  activeAgentId: string | null
}) {
  const navItems: { view: ViewType; label: string; icon: React.ReactNode }[] = [
    { view: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
    { view: 'jobSetup', label: 'Job Roles', icon: <FiEdit className="w-5 h-5" /> },
    { view: 'shortlist', label: 'Shortlists', icon: <FiList className="w-5 h-5" /> },
    { view: 'interviews', label: 'Interviews', icon: <FiCalendar className="w-5 h-5" /> },
    { view: 'settings', label: 'Settings', icon: <FiSettings className="w-5 h-5" /> },
  ]

  return (
    <div className={`flex flex-col border-r border-border/40 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`} style={{ backgroundColor: 'hsl(35, 25%, 90%)' }}>
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        {!collapsed && <h1 className="font-serif text-lg font-bold tracking-wide" style={{ color: 'hsl(27, 61%, 26%)' }}>SmartHire</h1>}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-md hover:bg-secondary transition-colors">
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {navItems.map(item => (
          <button
            key={item.view}
            onClick={() => setCurrentView(item.view)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${currentView === item.view ? 'text-primary-foreground shadow-sm' : 'text-foreground hover:bg-secondary'}`}
            style={currentView === item.view ? { backgroundColor: 'hsl(27, 61%, 26%)' } : undefined}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {!collapsed && (
        <div className="p-3">
          <AgentInfoPanel activeAgentId={activeAgentId} />
        </div>
      )}
    </div>
  )
}

// ─── DASHBOARD VIEW ──────────────────────────────────────────────────────────

function DashboardView({
  jobRoles,
  setCurrentView,
  setCurrentRoleId,
  showSampleData,
}: {
  jobRoles: JobRole[]
  setCurrentView: (v: ViewType) => void
  setCurrentRoleId: (id: string | null) => void
  showSampleData: boolean
}) {
  const roles = showSampleData && jobRoles.length === 0 ? SAMPLE_JOB_ROLES : jobRoles
  const analyzedRoles = roles.filter(r => r.status === 'analyzed' || r.status === 'notified' || r.status === 'scheduled')
  const totalShortlisted = analyzedRoles.reduce((sum, r) => sum + (r.recruitmentResult?.total_shortlisted ?? 0), 0)
  const totalInterviews = analyzedRoles.reduce((sum, r) => sum + (r.followupResult?.calendar_events_created ?? 0), 0)
  const pendingReviews = roles.filter(r => r.status === 'analyzed').length

  const kpis = [
    { label: 'Active Roles', value: roles.length, icon: <FiEdit className="w-5 h-5" />, trend: 'up' as const },
    { label: 'Candidates in Pipeline', value: totalShortlisted, icon: <FiUsers className="w-5 h-5" />, trend: 'up' as const },
    { label: 'Interviews Scheduled', value: totalInterviews, icon: <FiCalendar className="w-5 h-5" />, trend: 'up' as const },
    { label: 'Pending Reviews', value: pendingReviews, icon: <FiClock className="w-5 h-5" />, trend: 'down' as const },
  ]

  const recentActivity = showSampleData ? [
    { text: 'Shortlist generated for Senior Software Engineer', time: '2 hours ago', icon: <FiList className="w-4 h-4" /> },
    { text: 'Hiring manager notified for Senior Software Engineer', time: '1 hour ago', icon: <FiMail className="w-4 h-4" /> },
    { text: 'Interview invites sent to 4 candidates', time: '45 minutes ago', icon: <FiSend className="w-4 h-4" /> },
    { text: 'New role "Product Manager" created', time: '3 hours ago', icon: <FiPlus className="w-4 h-4" /> },
    { text: '24 resumes fetched from ATS', time: '2 hours ago', icon: <FiRefreshCw className="w-4 h-4" /> },
  ] : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Overview of your recruitment pipeline</p>
        </div>
        <Button onClick={() => { setCurrentRoleId(null); setCurrentView('jobSetup') }} className="gap-2" style={{ backgroundColor: 'hsl(27, 61%, 26%)', color: 'hsl(35, 29%, 98%)' }}>
          <FiPlus className="w-4 h-4" /> New Job Role
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <Card key={i} className="border-border/40 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-lg" style={{ backgroundColor: 'hsl(35, 20%, 88%)' }}>{kpi.icon}</div>
                {kpi.trend === 'up' ? <FiTrendingUp className="w-4 h-4 text-green-600" /> : <FiTrendingDown className="w-4 h-4 text-amber-600" />}
              </div>
              <p className="text-2xl font-bold mt-3" style={{ color: 'hsl(30, 22%, 14%)' }}>{kpi.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{kpi.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-border/40 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg">Active Job Roles</CardTitle>
              <CardDescription>Click a role to view its shortlist or continue setup</CardDescription>
            </CardHeader>
            <CardContent>
              {roles.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <FiEdit className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">No job roles yet</p>
                  <p className="text-xs mt-1">Create your first role to start recruiting</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {roles.map(role => (
                    <button
                      key={role.id}
                      onClick={() => {
                        setCurrentRoleId(role.id)
                        if (role.recruitmentResult) {
                          setCurrentView('shortlist')
                        } else {
                          setCurrentView('jobSetup')
                        }
                      }}
                      className="w-full flex items-center justify-between p-4 rounded-lg border border-border/30 hover:border-primary/40 hover:shadow-sm transition-all text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-primary-foreground font-serif font-bold" style={{ backgroundColor: 'hsl(27, 61%, 26%)' }}>
                          {role.title.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{role.title}</p>
                          <p className="text-xs text-muted-foreground">{role.department} -- Created {role.createdAt}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getStatusPillColor(role.status)}`}>
                          {role.status.charAt(0).toUpperCase() + role.status.slice(1)}
                        </span>
                        <FiChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="border-border/40 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {recentActivity.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FiClock className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">No recent activity</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentActivity.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="p-1.5 rounded-md mt-0.5" style={{ backgroundColor: 'hsl(35, 20%, 88%)' }}>{item.icon}</div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium leading-snug">{item.text}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

// ─── JOB ROLE SETUP VIEW ────────────────────────────────────────────────────

function JobSetupView({
  jobRoles,
  setJobRoles,
  currentRoleId,
  setCurrentRoleId,
  setCurrentView,
  setActiveAgentId,
  showSampleData,
}: {
  jobRoles: JobRole[]
  setJobRoles: React.Dispatch<React.SetStateAction<JobRole[]>>
  currentRoleId: string | null
  setCurrentRoleId: (id: string | null) => void
  setCurrentView: (v: ViewType) => void
  setActiveAgentId: (id: string | null) => void
  showSampleData: boolean
}) {
  const existingRole = currentRoleId ? jobRoles.find(r => r.id === currentRoleId) : null

  const [title, setTitle] = useState(existingRole?.title ?? (showSampleData ? 'Senior Software Engineer' : ''))
  const [department, setDepartment] = useState(existingRole?.department ?? (showSampleData ? 'Engineering' : ''))
  const [description, setDescription] = useState(existingRole?.description ?? (showSampleData ? 'We are looking for a senior software engineer with 5+ years of experience in React, TypeScript, Node.js, and cloud infrastructure (AWS/GCP). The ideal candidate will have experience leading small teams, strong system design skills, and a passion for building scalable products. Familiarity with CI/CD pipelines, containerization, and agile methodologies is preferred.' : ''))
  const [weights, setWeights] = useState(existingRole?.weights ?? { skills: 35, experience: 25, education: 20, cultural: 20 })
  const [threshold, setThreshold] = useState(existingRole?.threshold ?? 70)
  const [topN, setTopN] = useState(existingRole?.topN ?? 5)
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState<StatusMessage | null>(null)

  const descCharCount = description.length

  const adjustWeight = (key: keyof typeof weights, newValue: number) => {
    const oldValue = weights[key]
    const diff = newValue - oldValue
    if (diff === 0) return

    const otherKeys = (Object.keys(weights) as (keyof typeof weights)[]).filter(k => k !== key)
    const otherSum = otherKeys.reduce((s, k) => s + weights[k], 0)

    if (otherSum === 0) return

    const newWeights = { ...weights, [key]: newValue }
    let remaining = 100 - newValue
    otherKeys.forEach((k, i) => {
      if (i === otherKeys.length - 1) {
        newWeights[k] = Math.max(0, remaining)
      } else {
        const proportion = weights[k] / otherSum
        const adjusted = Math.max(0, Math.round(remaining * proportion))
        newWeights[k] = adjusted
        remaining -= adjusted
      }
    })
    setWeights(newWeights)
  }

  const handleFetchAnalyze = async () => {
    if (!title.trim() || !department || !description.trim()) {
      setStatusMsg({ type: 'error', text: 'Please fill in all required fields: title, department, and job description.' })
      return
    }

    setLoading(true)
    setStatusMsg({ type: 'info', text: 'Fetching resumes, analyzing candidates, and generating shortlist. This may take a moment...' })
    setActiveAgentId(AGENT_IDS.RECRUITMENT_COORDINATOR)

    const message = `Job Title: ${title}
Department: ${department}
Job Description: ${description}

Scoring Criteria:
- Skills Match Weight: ${weights.skills}%
- Experience Weight: ${weights.experience}%
- Education Weight: ${weights.education}%
- Cultural Fit Weight: ${weights.cultural}%
- Minimum Score Threshold: ${threshold}
- Top N Candidates: ${topN}

Please fetch resumes, analyze candidates, and generate a shortlist.`

    try {
      const result = await callAIAgent(message, AGENT_IDS.RECRUITMENT_COORDINATOR)
      setActiveAgentId(null)

      if (result.success) {
        const parsed = parseAgentResponse(result?.response?.result)
        const shortlisted = Array.isArray(parsed?.shortlisted_candidates) ? parsed.shortlisted_candidates as ShortlistedCandidate[] : []
        const rejected = Array.isArray(parsed?.rejected_candidates) ? parsed.rejected_candidates as RejectedCandidate[] : []

        const recruitmentResult: RecruitmentResult = {
          shortlisted_candidates: shortlisted,
          rejected_candidates: rejected,
          total_candidates_fetched: typeof parsed?.total_candidates_fetched === 'number' ? parsed.total_candidates_fetched : shortlisted.length + rejected.length,
          total_analyzed: typeof parsed?.total_analyzed === 'number' ? parsed.total_analyzed : shortlisted.length + rejected.length,
          total_shortlisted: typeof parsed?.total_shortlisted === 'number' ? parsed.total_shortlisted : shortlisted.length,
          threshold_used: typeof parsed?.threshold_used === 'number' ? parsed.threshold_used : threshold,
          pipeline_status: typeof parsed?.pipeline_status === 'string' ? parsed.pipeline_status : 'Completed',
        }

        const roleId = currentRoleId ?? generateId()
        const newRole: JobRole = {
          id: roleId,
          title,
          department,
          description,
          weights,
          threshold,
          topN,
          createdAt: new Date().toISOString().slice(0, 10),
          status: 'analyzed',
          recruitmentResult,
        }

        setJobRoles(prev => {
          const existing = prev.findIndex(r => r.id === roleId)
          if (existing >= 0) {
            const updated = [...prev]
            updated[existing] = newRole
            return updated
          }
          return [...prev, newRole]
        })
        setCurrentRoleId(roleId)
        setStatusMsg({ type: 'success', text: `Analysis complete! ${recruitmentResult.total_shortlisted} candidates shortlisted from ${recruitmentResult.total_candidates_fetched} fetched.` })

        setTimeout(() => setCurrentView('shortlist'), 1500)
      } else {
        setStatusMsg({ type: 'error', text: result?.error ?? 'Failed to analyze candidates. Please try again.' })
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'An unexpected error occurred. Please try again.' })
      setActiveAgentId(null)
    }
    setLoading(false)
  }

  const weightSliders: { key: keyof typeof weights; label: string }[] = [
    { key: 'skills', label: 'Skills Match' },
    { key: 'experience', label: 'Experience Relevance' },
    { key: 'education', label: 'Education Fit' },
    { key: 'cultural', label: 'Cultural Indicators' },
  ]

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">{existingRole ? 'Edit Job Role' : 'New Job Role'}</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure the role and scoring criteria, then fetch and analyze candidates</p>
        </div>
        <Button variant="outline" onClick={() => setCurrentView('dashboard')} className="gap-2 border-border/50">
          <FiChevronLeft className="w-4 h-4" /> Back
        </Button>
      </div>

      <StatusBanner message={statusMsg} onDismiss={() => setStatusMsg(null)} />

      {loading ? (
        <SkeletonLoader />
      ) : (
        <>
          <Card className="border-border/40 shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Role Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="job-title" className="text-sm font-medium">Job Title *</Label>
                  <Input
                    id="job-title"
                    placeholder="e.g., Senior Software Engineer"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="border-border/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Department *</Label>
                  <Select value={department} onValueChange={setDepartment}>
                    <SelectTrigger className="border-border/50">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map(d => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="job-desc" className="text-sm font-medium">Job Description *</Label>
                  <span className="text-xs text-muted-foreground">{descCharCount} characters</span>
                </div>
                <Textarea
                  id="job-desc"
                  placeholder="Enter the full job description, including required skills, experience, qualifications, and cultural expectations..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={8}
                  className="border-border/50 leading-relaxed"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Scorecard Weights</CardTitle>
              <CardDescription>Adjust the weight of each scoring dimension. Weights must sum to 100%.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {weightSliders.map(ws => (
                <div key={ws.key} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-sm font-medium">{ws.label}</Label>
                    <span className="text-sm font-semibold tabular-nums" style={{ color: 'hsl(27, 61%, 26%)' }}>{weights[ws.key]}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={weights[ws.key]}
                    onChange={e => adjustWeight(ws.key, parseInt(e.target.value, 10))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer accent-amber-800"
                    style={{ accentColor: 'hsl(27, 61%, 26%)' }}
                  />
                </div>
              ))}
              <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-md" style={{ backgroundColor: 'hsl(35, 20%, 88%)' }}>
                <FiAlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Total: {weights.skills + weights.experience + weights.education + weights.cultural}% (must equal 100%)</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Threshold and Shortlist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="threshold" className="text-sm font-medium">Minimum Score Threshold</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="threshold"
                      type="number"
                      min={0}
                      max={100}
                      value={threshold}
                      onChange={e => setThreshold(Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)))}
                      className="w-24 border-border/50"
                    />
                    <span className="text-sm text-muted-foreground">out of 100</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="topn" className="text-sm font-medium">Top-N Shortlist Count</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="topn"
                      type="number"
                      min={1}
                      max={20}
                      value={topN}
                      onChange={e => setTopN(Math.min(20, Math.max(1, parseInt(e.target.value, 10) || 1)))}
                      className="w-24 border-border/50"
                    />
                    <span className="text-sm text-muted-foreground">candidates</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleFetchAnalyze}
            disabled={loading || !title.trim() || !department || !description.trim()}
            className="w-full h-12 text-base font-semibold gap-2 shadow-md"
            style={{ backgroundColor: 'hsl(27, 61%, 26%)', color: 'hsl(35, 29%, 98%)' }}
          >
            <FiSearch className="w-5 h-5" /> Fetch and Analyze Candidates
          </Button>
        </>
      )}
    </div>
  )
}

// ─── SHORTLIST REVIEW VIEW ──────────────────────────────────────────────────

function ShortlistView({
  jobRoles,
  setJobRoles,
  currentRoleId,
  setCurrentView,
  setActiveAgentId,
  showSampleData,
}: {
  jobRoles: JobRole[]
  setJobRoles: React.Dispatch<React.SetStateAction<JobRole[]>>
  currentRoleId: string | null
  setCurrentView: (v: ViewType) => void
  setActiveAgentId: (id: string | null) => void
  showSampleData: boolean
}) {
  const allRoles = showSampleData && jobRoles.length === 0 ? SAMPLE_JOB_ROLES : jobRoles
  const role = currentRoleId ? allRoles.find(r => r.id === currentRoleId) : allRoles.find(r => r.recruitmentResult)

  const recruitmentResult = role?.recruitmentResult
  const shortlisted = Array.isArray(recruitmentResult?.shortlisted_candidates) ? recruitmentResult.shortlisted_candidates : []
  const rejected = Array.isArray(recruitmentResult?.rejected_candidates) ? recruitmentResult.rejected_candidates : []

  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set())
  const [selectedCandidates, setSelectedCandidates] = useState<Set<number>>(new Set())
  const [sortField, setSortField] = useState<'overall_score' | 'skills_match_percent' | 'experience_score' | 'education_fit' | 'cultural_fit'>('overall_score')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [showRejected, setShowRejected] = useState(false)
  const [hiringManagerEmail, setHiringManagerEmail] = useState(showSampleData ? 'hiring.manager@company.com' : '')
  const [meetingDuration, setMeetingDuration] = useState('60')
  const [notifierLoading, setNotifierLoading] = useState(false)
  const [followupLoading, setFollowupLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState<StatusMessage | null>(null)

  const notifierResult = role?.notifierResult
  const followupResult = role?.followupResult

  const toggleExpand = (i: number) => {
    setExpandedRows(prev => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  const toggleSelect = (i: number) => {
    setSelectedCandidates(prev => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selectedCandidates.size === shortlisted.length) {
      setSelectedCandidates(new Set())
    } else {
      setSelectedCandidates(new Set(shortlisted.map((_, i) => i)))
    }
  }

  const sortedCandidates = [...shortlisted].sort((a, b) => {
    const aVal = (a as Record<string, unknown>)[sortField] as number ?? 0
    const bVal = (b as Record<string, unknown>)[sortField] as number ?? 0
    return sortDir === 'desc' ? bVal - aVal : aVal - bVal
  })

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'desc' ? 'asc' : 'desc')
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  const SortIcon = ({ field }: { field: typeof sortField }) => {
    if (sortField !== field) return <FiArrowDown className="w-3 h-3 opacity-30" />
    return sortDir === 'desc' ? <FiArrowDown className="w-3 h-3" /> : <FiArrowUp className="w-3 h-3" />
  }

  const handleNotifyManager = async () => {
    if (!hiringManagerEmail.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter the hiring manager email address.' })
      return
    }
    const selected = selectedCandidates.size > 0
      ? shortlisted.filter((_, i) => selectedCandidates.has(i))
      : shortlisted

    setNotifierLoading(true)
    setStatusMsg({ type: 'info', text: 'Sending notification to hiring manager and checking calendar availability...' })
    setActiveAgentId(AGENT_IDS.HIRING_MANAGER_NOTIFIER)

    const message = `Please notify the hiring manager about our top candidates.

Hiring Manager Email: ${hiringManagerEmail}
Meeting Duration: ${meetingDuration} minutes
Job Role: ${role?.title ?? 'Open Position'}

Shortlisted Candidates:
${JSON.stringify(selected.map(c => ({ name: c.candidate_name, email: c.candidate_email, score: c.overall_score, skills: c.skills_match_percent, experience: c.experience_score, summary: c.summary })), null, 2)}

Please send the email and check calendar for available slots.`

    try {
      const result = await callAIAgent(message, AGENT_IDS.HIRING_MANAGER_NOTIFIER)
      setActiveAgentId(null)

      if (result.success) {
        const parsed = parseAgentResponse(result?.response?.result)
        const notifResult: NotifierResult = {
          email_sent: !!parsed?.email_sent,
          email_recipient: typeof parsed?.email_recipient === 'string' ? parsed.email_recipient : hiringManagerEmail,
          email_subject: typeof parsed?.email_subject === 'string' ? parsed.email_subject : '',
          candidates_included: typeof parsed?.candidates_included === 'number' ? parsed.candidates_included : selected.length,
          available_slots: Array.isArray(parsed?.available_slots) ? parsed.available_slots as TimeSlot[] : [],
          notification_status: typeof parsed?.notification_status === 'string' ? parsed.notification_status : 'Completed',
        }

        if (role) {
          setJobRoles(prev => prev.map(r => r.id === role.id ? { ...r, notifierResult: notifResult, status: 'notified' as const } : r))
        }
        setStatusMsg({ type: 'success', text: `Hiring manager notified successfully. ${notifResult.available_slots.length} available time slots found.` })
      } else {
        setStatusMsg({ type: 'error', text: result?.error ?? 'Failed to notify hiring manager.' })
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'An unexpected error occurred while notifying the hiring manager.' })
      setActiveAgentId(null)
    }
    setNotifierLoading(false)
  }

  const handleScheduleCandidates = async () => {
    const selected = selectedCandidates.size > 0
      ? shortlisted.filter((_, i) => selectedCandidates.has(i))
      : shortlisted

    const slots = Array.isArray(notifierResult?.available_slots) ? notifierResult.available_slots : []

    setFollowupLoading(true)
    setStatusMsg({ type: 'info', text: 'Sending interview invitations and creating calendar events...' })
    setActiveAgentId(AGENT_IDS.CANDIDATE_FOLLOWUP)

    const message = `Please schedule interviews with the following shortlisted candidates.

Job Role: ${role?.title ?? 'Open Position'}
Meeting Duration: ${meetingDuration} minutes

Candidates to contact:
${JSON.stringify(selected.map(c => ({ name: c.candidate_name, email: c.candidate_email, score: c.overall_score })), null, 2)}

Available interview slots:
${JSON.stringify(slots, null, 2)}

Please email each candidate and create calendar events.`

    try {
      const result = await callAIAgent(message, AGENT_IDS.CANDIDATE_FOLLOWUP)
      setActiveAgentId(null)

      if (result.success) {
        const parsed = parseAgentResponse(result?.response?.result)
        const fuResult: FollowupResult = {
          emails_sent: typeof parsed?.emails_sent === 'number' ? parsed.emails_sent : 0,
          candidates_contacted: Array.isArray(parsed?.candidates_contacted) ? parsed.candidates_contacted as ContactedCandidate[] : [],
          calendar_events_created: typeof parsed?.calendar_events_created === 'number' ? parsed.calendar_events_created : 0,
          followup_status: typeof parsed?.followup_status === 'string' ? parsed.followup_status : 'Completed',
        }

        if (role) {
          setJobRoles(prev => prev.map(r => r.id === role.id ? { ...r, followupResult: fuResult, status: 'scheduled' as const } : r))
        }
        setStatusMsg({ type: 'success', text: `${fuResult.emails_sent} candidates contacted. ${fuResult.calendar_events_created} calendar events created.` })
      } else {
        setStatusMsg({ type: 'error', text: result?.error ?? 'Failed to schedule with candidates.' })
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'An unexpected error occurred while scheduling candidates.' })
      setActiveAgentId(null)
    }
    setFollowupLoading(false)
  }

  if (!recruitmentResult && !showSampleData) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-foreground">Shortlist Review</h2>
          <Button variant="outline" onClick={() => setCurrentView('dashboard')} className="gap-2 border-border/50">
            <FiChevronLeft className="w-4 h-4" /> Back
          </Button>
        </div>
        <Card className="border-border/40 shadow-sm">
          <CardContent className="py-16 text-center">
            <FiList className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-40" />
            <h3 className="font-serif text-lg font-semibold mb-2">No Shortlists Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Set up a job role and run the analysis to see shortlisted candidates here.</p>
            <Button onClick={() => setCurrentView('jobSetup')} className="gap-2" style={{ backgroundColor: 'hsl(27, 61%, 26%)', color: 'hsl(35, 29%, 98%)' }}>
              <FiPlus className="w-4 h-4" /> Create Job Role
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Shortlist Review</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {role?.title ?? 'Job Role'} -- {role?.department ?? ''} -- {recruitmentResult?.total_shortlisted ?? shortlisted.length} shortlisted from {recruitmentResult?.total_candidates_fetched ?? 0} candidates
          </p>
        </div>
        <Button variant="outline" onClick={() => setCurrentView('dashboard')} className="gap-2 border-border/50">
          <FiChevronLeft className="w-4 h-4" /> Back
        </Button>
      </div>

      <StatusBanner message={statusMsg} onDismiss={() => setStatusMsg(null)} />

      {/* Pipeline stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Fetched', value: recruitmentResult?.total_candidates_fetched ?? 0 },
          { label: 'Analyzed', value: recruitmentResult?.total_analyzed ?? 0 },
          { label: 'Shortlisted', value: recruitmentResult?.total_shortlisted ?? shortlisted.length },
          { label: 'Threshold', value: `${recruitmentResult?.threshold_used ?? 0}%` },
          { label: 'Status', value: recruitmentResult?.pipeline_status ?? 'N/A' },
        ].map((stat, i) => (
          <Card key={i} className="border-border/40 shadow-sm">
            <CardContent className="p-3 text-center">
              <p className="text-lg font-bold" style={{ color: 'hsl(27, 61%, 26%)' }}>{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Candidate table */}
      <Card className="border-border/40 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-lg">Shortlisted Candidates</CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{selectedCandidates.size} selected</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="w-full">
            <div className="min-w-[700px]">
              {/* Table header */}
              <div className="grid grid-cols-[40px_1fr_90px_70px_70px_70px_90px] gap-2 px-4 py-2.5 border-b border-border/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider" style={{ backgroundColor: 'hsl(35, 20%, 88%)' }}>
                <div className="flex items-center">
                  <Checkbox
                    checked={shortlisted.length > 0 && selectedCandidates.size === shortlisted.length}
                    onCheckedChange={toggleSelectAll}
                  />
                </div>
                <div>Candidate</div>
                <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('overall_score')}>
                  Score <SortIcon field="overall_score" />
                </button>
                <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('skills_match_percent')}>
                  Skills <SortIcon field="skills_match_percent" />
                </button>
                <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('experience_score')}>
                  Exp <SortIcon field="experience_score" />
                </button>
                <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('education_fit')}>
                  Edu <SortIcon field="education_fit" />
                </button>
                <div>Status</div>
              </div>

              {/* Table rows */}
              {sortedCandidates.map((candidate, idx) => {
                const originalIdx = shortlisted.findIndex(c => c.candidate_email === candidate.candidate_email)
                const isExpanded = expandedRows.has(originalIdx)
                const isSelected = selectedCandidates.has(originalIdx)

                return (
                  <div key={originalIdx} className={`border-b border-border/20 transition-colors ${isSelected ? 'bg-primary/5' : ''}`}>
                    <div
                      className="grid grid-cols-[40px_1fr_90px_70px_70px_70px_90px] gap-2 px-4 py-3 items-center cursor-pointer hover:bg-secondary/50 transition-colors"
                      onClick={() => toggleExpand(originalIdx)}
                    >
                      <div className="flex items-center" onClick={e => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSelect(originalIdx)}
                        />
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground flex-shrink-0" style={{ backgroundColor: 'hsl(27, 61%, 26%)' }}>
                          {(candidate.candidate_name ?? '?').charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{candidate.candidate_name ?? 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground truncate">{candidate.candidate_email ?? ''}</p>
                        </div>
                        {isExpanded ? <FiChevronUp className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" /> : <FiChevronDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />}
                      </div>
                      <div>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getScoreBgColor(candidate.overall_score ?? 0)}`}>
                          {candidate.overall_score ?? 0}
                        </span>
                      </div>
                      <span className={`text-sm font-medium ${getScoreColor(candidate.skills_match_percent ?? 0)}`}>{candidate.skills_match_percent ?? 0}%</span>
                      <span className={`text-sm font-medium ${getScoreColor(candidate.experience_score ?? 0)}`}>{candidate.experience_score ?? 0}%</span>
                      <span className={`text-sm font-medium ${getScoreColor(candidate.education_fit ?? 0)}`}>{candidate.education_fit ?? 0}%</span>
                      <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-300">Shortlisted</Badge>
                    </div>

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 ml-[40px]">
                        <div className="p-4 rounded-lg border border-border/30" style={{ backgroundColor: 'hsl(35, 29%, 95%)' }}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Scorecard</h4>
                                <div className="space-y-2.5">
                                  <ScoreBar label="Skills Match" value={candidate.skills_match_percent ?? 0} />
                                  <ScoreBar label="Experience" value={candidate.experience_score ?? 0} />
                                  <ScoreBar label="Education Fit" value={candidate.education_fit ?? 0} />
                                  <ScoreBar label="Cultural Fit" value={candidate.cultural_fit ?? 0} />
                                </div>
                              </div>

                              <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Strengths</h4>
                                <div className="space-y-1.5">
                                  {Array.isArray(candidate.strengths) && candidate.strengths.map((s, si) => (
                                    <div key={si} className="flex items-start gap-2 text-xs">
                                      <FiCheck className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                                      <span>{s}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Gaps</h4>
                                <div className="space-y-1.5">
                                  {Array.isArray(candidate.gaps) && candidate.gaps.map((g, gi) => (
                                    <div key={gi} className="flex items-start gap-2 text-xs">
                                      <FiAlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                                      <span>{g}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Summary</h4>
                                <div className="text-sm leading-relaxed">{renderMarkdown(candidate.summary ?? '')}</div>
                              </div>
                              <Separator className="bg-border/30" />
                              <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Selection Rationale</h4>
                                <div className="text-sm leading-relaxed">{renderMarkdown(candidate.selection_rationale ?? '')}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              {shortlisted.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  <FiUsers className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No candidates matched the criteria</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Rejected candidates */}
      {rejected.length > 0 && (
        <Collapsible open={showRejected} onOpenChange={setShowRejected}>
          <Card className="border-border/40 shadow-sm">
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-secondary/30 transition-colors">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif text-base flex items-center gap-2">
                    <FiX className="w-4 h-4 text-red-500" />
                    Rejected Candidates ({rejected.length})
                  </CardTitle>
                  {showRejected ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0 space-y-2">
                {rejected.map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border/20">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-xs font-bold text-red-700">
                        {(c.candidate_name ?? '?').charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{c.candidate_name ?? 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">{c.rejection_reason ?? ''}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-bold ${getScoreColor(c.overall_score ?? 0)}`}>{c.overall_score ?? 0}</span>
                  </div>
                ))}
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Action bar */}
      <Card className="border-border/40 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-lg">Actions</CardTitle>
          <CardDescription>Notify the hiring manager or schedule interviews with selected candidates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Notify hiring manager */}
          <div className="space-y-3 p-4 rounded-lg border border-border/30" style={{ backgroundColor: 'hsl(35, 29%, 95%)' }}>
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <FiMail className="w-4 h-4" /> Notify Hiring Manager
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2 space-y-1.5">
                <Label className="text-xs">Hiring Manager Email *</Label>
                <Input
                  type="email"
                  placeholder="manager@company.com"
                  value={hiringManagerEmail}
                  onChange={e => setHiringManagerEmail(e.target.value)}
                  className="border-border/50"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Meeting Duration</Label>
                <Select value={meetingDuration} onValueChange={setMeetingDuration}>
                  <SelectTrigger className="border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MEETING_DURATIONS.map(d => (
                      <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              onClick={handleNotifyManager}
              disabled={notifierLoading || !hiringManagerEmail.trim()}
              className="gap-2"
              style={{ backgroundColor: 'hsl(27, 61%, 26%)', color: 'hsl(35, 29%, 98%)' }}
            >
              {notifierLoading ? (
                <><FiRefreshCw className="w-4 h-4 animate-spin" /> Notifying...</>
              ) : (
                <><FiSend className="w-4 h-4" /> Notify Hiring Manager</>
              )}
            </Button>
          </div>

          {/* Notifier results */}
          {notifierResult && (
            <div className="p-4 rounded-lg border border-green-200 bg-green-50 space-y-3">
              <div className="flex items-center gap-2">
                <FiCheck className="w-4 h-4 text-green-600" />
                <h4 className="text-sm font-semibold text-green-800">Notification Sent</h4>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Recipient</p>
                  <p className="font-medium">{notifierResult.email_recipient ?? ''}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Subject</p>
                  <p className="font-medium">{notifierResult.email_subject ?? ''}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Candidates Included</p>
                  <p className="font-medium">{notifierResult.candidates_included ?? 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium">{notifierResult.notification_status ?? ''}</p>
                </div>
              </div>
              {Array.isArray(notifierResult.available_slots) && notifierResult.available_slots.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-green-800 mb-2">Available Interview Slots</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {notifierResult.available_slots.map((slot, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-md bg-white border border-green-200 text-xs">
                        <FiCalendar className="w-3.5 h-3.5 text-green-600" />
                        <span className="font-medium">{slot.date ?? ''}</span>
                        <span className="text-muted-foreground">{slot.start_time ?? ''} - {slot.end_time ?? ''}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Schedule with candidates */}
          <div className="space-y-3 p-4 rounded-lg border border-border/30" style={{ backgroundColor: 'hsl(35, 29%, 95%)' }}>
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <FiCalendar className="w-4 h-4" /> Schedule with Candidates
            </h4>
            <p className="text-xs text-muted-foreground">
              Send interview invitations to {selectedCandidates.size > 0 ? `${selectedCandidates.size} selected` : `all ${shortlisted.length}`} candidates
              {Array.isArray(notifierResult?.available_slots) && notifierResult.available_slots.length > 0 ? ` using ${notifierResult.available_slots.length} available time slots` : ''}.
            </p>
            <Button
              onClick={handleScheduleCandidates}
              disabled={followupLoading || shortlisted.length === 0}
              className="gap-2"
              style={{ backgroundColor: 'hsl(43, 75%, 38%)', color: 'hsl(35, 29%, 98%)' }}
            >
              {followupLoading ? (
                <><FiRefreshCw className="w-4 h-4 animate-spin" /> Scheduling...</>
              ) : (
                <><FiCalendar className="w-4 h-4" /> Schedule with Candidates</>
              )}
            </Button>
          </div>

          {/* Follow-up results */}
          {followupResult && (
            <div className="p-4 rounded-lg border border-purple-200 bg-purple-50 space-y-3">
              <div className="flex items-center gap-2">
                <FiCheck className="w-4 h-4 text-purple-600" />
                <h4 className="text-sm font-semibold text-purple-800">Interviews Scheduled</h4>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Emails Sent</p>
                  <p className="font-bold text-lg" style={{ color: 'hsl(27, 61%, 26%)' }}>{followupResult.emails_sent ?? 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Calendar Events</p>
                  <p className="font-bold text-lg" style={{ color: 'hsl(27, 61%, 26%)' }}>{followupResult.calendar_events_created ?? 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium">{followupResult.followup_status ?? ''}</p>
                </div>
              </div>
              {Array.isArray(followupResult.candidates_contacted) && followupResult.candidates_contacted.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-purple-800">Contacted Candidates</p>
                  {followupResult.candidates_contacted.map((cc, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-md bg-white border border-purple-200 text-xs">
                      <div className="flex items-center gap-2">
                        {cc.email_sent ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiX className="w-3.5 h-3.5 text-red-500" />}
                        <span className="font-medium">{cc.candidate_name ?? 'Unknown'}</span>
                        <span className="text-muted-foreground">{cc.candidate_email ?? ''}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {Array.isArray(cc.proposed_slots) && cc.proposed_slots.map((slot, si) => (
                          <span key={si} className="px-2 py-0.5 rounded bg-purple-100 text-purple-700">{slot.date ?? ''} {slot.start_time ?? ''}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ─── INTERVIEWS VIEW ─────────────────────────────────────────────────────────

function InterviewsView({
  jobRoles,
  showSampleData,
}: {
  jobRoles: JobRole[]
  showSampleData: boolean
}) {
  const allRoles = showSampleData && jobRoles.length === 0 ? SAMPLE_JOB_ROLES : jobRoles
  const [statusFilter, setStatusFilter] = useState('all')

  interface InterviewItem {
    candidateName: string
    candidateEmail: string
    role: string
    date: string
    time: string
    status: string
  }

  const interviews: InterviewItem[] = []
  allRoles.forEach(role => {
    const contacted = Array.isArray(role.followupResult?.candidates_contacted) ? role.followupResult!.candidates_contacted : []
    contacted.forEach(cc => {
      const slots = Array.isArray(cc.proposed_slots) ? cc.proposed_slots : []
      slots.forEach(slot => {
        interviews.push({
          candidateName: cc.candidate_name ?? 'Unknown',
          candidateEmail: cc.candidate_email ?? '',
          role: role.title,
          date: slot.date ?? '',
          time: `${slot.start_time ?? ''} - ${slot.end_time ?? ''}`,
          status: cc.email_sent ? 'Scheduled' : 'Pending Response',
        })
      })
    })
  })

  const filteredInterviews = statusFilter === 'all'
    ? interviews
    : interviews.filter(i => i.status === statusFilter)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Interview Tracker</h2>
        <p className="text-sm text-muted-foreground mt-1">Track all scheduled and pending interviews across roles</p>
      </div>

      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="all">All ({interviews.length})</TabsTrigger>
          <TabsTrigger value="Scheduled">Scheduled ({interviews.filter(i => i.status === 'Scheduled').length})</TabsTrigger>
          <TabsTrigger value="Pending Response">Pending ({interviews.filter(i => i.status === 'Pending Response').length})</TabsTrigger>
          <TabsTrigger value="Declined">Declined ({interviews.filter(i => i.status === 'Declined').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filteredInterviews.length === 0 ? (
        <Card className="border-border/40 shadow-sm">
          <CardContent className="py-16 text-center">
            <FiCalendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-40" />
            <h3 className="font-serif text-lg font-semibold mb-2">No Interviews Found</h3>
            <p className="text-sm text-muted-foreground">
              {statusFilter === 'all'
                ? 'Schedule interviews from the Shortlist Review to see them here.'
                : `No interviews with status "${statusFilter}".`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInterviews.map((interview, i) => (
            <Card key={i} className="border-border/40 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-primary-foreground" style={{ backgroundColor: 'hsl(27, 61%, 26%)' }}>
                      {interview.candidateName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{interview.candidateName}</p>
                      <p className="text-xs text-muted-foreground">{interview.candidateEmail}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={interview.status === 'Scheduled' ? 'bg-green-50 text-green-700 border-green-300' : 'bg-amber-50 text-amber-700 border-amber-300'}>
                    {interview.status}
                  </Badge>
                </div>
                <Separator className="my-3 bg-border/30" />
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">Role</p>
                    <p className="font-medium">{interview.role}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Date</p>
                    <p className="font-medium">{interview.date}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Time</p>
                    <p className="font-medium">{interview.time}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── SETTINGS VIEW ───────────────────────────────────────────────────────────

function SettingsView() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Configure your SmartHire preferences</p>
      </div>

      <Card className="border-border/40 shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Default Scoring Weights</CardTitle>
          <CardDescription>These defaults will pre-fill when creating new job roles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Default Threshold</Label>
              <Input type="number" defaultValue={70} className="border-border/50" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Default Top-N</Label>
              <Input type="number" defaultValue={5} className="border-border/50" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/40 shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Notification Preferences</CardTitle>
          <CardDescription>Control how you receive updates about recruitment activity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">Email Notifications</p>
              <p className="text-xs text-muted-foreground">Receive email updates on pipeline changes</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator className="bg-border/30" />
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">Auto-Schedule Interviews</p>
              <p className="text-xs text-muted-foreground">Automatically send interview invitations after manager approval</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/40 shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-lg">About</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground leading-relaxed">
            SmartHire is an AI-powered recruitment automation platform. It orchestrates resume fetching from your ATS,
            analyzes candidates against job-specific scoring criteria, generates shortlists, and automates communication
            with hiring managers and candidates -- all powered by intelligent AI agents.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── MAIN PAGE ───────────────────────────────────────────────────────────────

export default function Page() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [jobRoles, setJobRoles] = useState<JobRole[]>([])
  const [currentRoleId, setCurrentRoleId] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  return (
    <TooltipProvider>
      <div style={THEME_VARS} className="min-h-screen flex bg-background text-foreground font-sans" >
        {/* Sidebar */}
        <AppSidebar
          currentView={currentView}
          setCurrentView={setCurrentView}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          activeAgentId={activeAgentId}
        />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Header */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-border/30" style={{ backgroundColor: 'hsl(35, 29%, 92%)' }}>
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-2 rounded-md hover:bg-secondary transition-colors md:hidden">
                <FiMenu className="w-5 h-5" />
              </button>
              <h1 className="font-serif text-xl font-bold tracking-wide" style={{ color: 'hsl(27, 61%, 26%)' }}>SmartHire</h1>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: 'hsl(43, 75%, 38%)', color: 'hsl(35, 29%, 98%)' }}>Beta</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                />
              </div>
              <button className="p-2 rounded-md hover:bg-secondary transition-colors relative">
                <FiBell className="w-5 h-5" />
                {showSampleData && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ backgroundColor: 'hsl(0, 84%, 60%)' }} />
                )}
              </button>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground" style={{ backgroundColor: 'hsl(27, 61%, 26%)' }}>
                <FiUser className="w-4 h-4" />
              </div>
            </div>
          </header>

          {/* Page content */}
          <ScrollArea className="flex-1">
            <main className="p-6 max-w-6xl mx-auto w-full" style={{ letterSpacing: '0.01em', lineHeight: '1.65' }}>
              {currentView === 'dashboard' && (
                <DashboardView
                  jobRoles={jobRoles}
                  setCurrentView={setCurrentView}
                  setCurrentRoleId={setCurrentRoleId}
                  showSampleData={showSampleData}
                />
              )}
              {currentView === 'jobSetup' && (
                <JobSetupView
                  jobRoles={jobRoles}
                  setJobRoles={setJobRoles}
                  currentRoleId={currentRoleId}
                  setCurrentRoleId={setCurrentRoleId}
                  setCurrentView={setCurrentView}
                  setActiveAgentId={setActiveAgentId}
                  showSampleData={showSampleData}
                />
              )}
              {currentView === 'shortlist' && (
                <ShortlistView
                  jobRoles={jobRoles}
                  setJobRoles={setJobRoles}
                  currentRoleId={currentRoleId}
                  setCurrentView={setCurrentView}
                  setActiveAgentId={setActiveAgentId}
                  showSampleData={showSampleData}
                />
              )}
              {currentView === 'interviews' && (
                <InterviewsView
                  jobRoles={jobRoles}
                  showSampleData={showSampleData}
                />
              )}
              {currentView === 'settings' && (
                <SettingsView />
              )}
            </main>
          </ScrollArea>
        </div>
      </div>
    </TooltipProvider>
  )
}
