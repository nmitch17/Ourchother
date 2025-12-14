// ============================================
// CONSTANTS
// ============================================
export const OURCHOTHER_CLIENT_ID = '00000000-0000-0000-0000-000000000001'

// ============================================
// ENUMS
// ============================================
export type ProjectType = 'internal' | 'external'
export type ProjectStatus = 'pending' | 'active' | 'on_hold' | 'completed' | 'cancelled'
export type MilestoneStatus = 'upcoming' | 'in_progress' | 'complete' | 'blocked'
export type TaskStatus = 'todo' | 'in_progress' | 'complete' | 'blocked'
export type ClientTaskPriority = 'high' | 'medium' | 'low'
export type ClientTaskStatus = 'pending' | 'completed' | 'blocked'
export type SubmissionStatus = 'pending' | 'reviewed' | 'converted'
export type TransactionType = 'income' | 'expense'
export type RevenueFrequency = 'monthly' | 'annual'

// Task Block Types
export type ClientTaskType =
  | 'blank'
  | 'url'
  | 'budget'
  | 'client_info'
  | 'project_info'
  | 'inspiration'
  | 'brand_assets'
  | 'links'
  | 'credentials'
  | 'contract'
  | 'social_media'
  | 'team_contacts'
  | 'document_review'

export type NotificationType =
  | 'task_completed'
  | 'discovery_submitted'
  | 'onboarding_submitted'
  | 'task_blocked'

export type DiscoveryStatus = 'pending' | 'reviewed' | 'converted'

// ============================================
// DATABASE MODELS
// ============================================
export interface Client {
  id: string
  name: string
  email: string
  phone: string | null
  company: string | null
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  slug: string
  name: string
  client_id: string
  type?: ProjectType
  status: ProjectStatus
  description: string | null
  deliverables: string[] // JSON array
  start_date: string | null
  target_end_date: string | null
  dashboard_password: string | null
  project_value: number | null
  is_recurring: boolean
  created_at: string
  updated_at: string
  // Relationships (populated when needed)
  client?: Client
  milestones?: Milestone[]
  tasks?: Task[]
  client_tasks?: ClientTask[]
  onboarding_submissions?: OnboardingSubmission[]
}

export interface Milestone {
  id: string
  project_id: string
  name: string
  description: string | null
  due_date: string | null
  status: MilestoneStatus
  sort_order: number
  created_at: string
  updated_at: string
  // Relationships
  tasks?: Task[]
}

export interface Task {
  id: string
  project_id: string
  milestone_id: string | null
  title: string
  description: string | null
  status: TaskStatus
  due_date: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface ClientTaskLink {
  label: string
  url: string
}

export interface ClientTask {
  id: string
  project_id: string
  title: string
  description: string | null
  priority: ClientTaskPriority
  status: ClientTaskStatus
  status_note: string | null
  due_date: string | null
  links: ClientTaskLink[] // JSON array
  files: string[] // Storage paths
  completed_at: string | null
  acknowledged_at: string | null
  created_at: string
  updated_at: string
  // Task Block Fields
  task_type: ClientTaskType
  task_config: TaskConfig
  response_data: TaskResponseData | null
  synced_at: string | null
  sort_order: number
}

// ============================================
// TASK BLOCK TYPES
// ============================================

// Task Configuration - varies by type
export interface TaskConfig {
  // Budget config
  budget_options?: string[]
  // URL config
  url_placeholder?: string
  // Contract config
  document_url?: string
  document_title?: string
  // Document review config
  document_viewer_url?: string
  // Generic
  instructions?: string
}

// Task Response Data - varies by type
export type TaskResponseData =
  | BlankTaskResponse
  | UrlTaskResponse
  | BudgetTaskResponse
  | ClientInfoTaskResponse
  | ProjectInfoTaskResponse
  | InspirationTaskResponse
  | BrandAssetsTaskResponse
  | LinksTaskResponse
  | CredentialsTaskResponse
  | ContractTaskResponse
  | SocialMediaTaskResponse
  | TeamContactsTaskResponse
  | DocumentReviewTaskResponse

export interface BlankTaskResponse {
  acknowledged: boolean
}

export interface UrlTaskResponse {
  url: string
}

export interface BudgetTaskResponse {
  selected_budget: string
}

export interface ClientInfoTaskResponse {
  name: string
  company?: string
  email: string
  phone?: string
}

export interface ProjectInfoTaskResponse {
  name: string
  description?: string
  start_date?: string
  end_date?: string
}

export interface InspirationItem {
  type: 'link' | 'image'
  value: string // URL or storage path
  label?: string
}

export interface InspirationTaskResponse {
  items: InspirationItem[]
}

export interface BrandAssetsTaskResponse {
  files: string[] // Storage paths
}

export interface LinkItem {
  label: string
  url: string
}

export interface LinksTaskResponse {
  links: LinkItem[]
}

export interface CredentialItem {
  name: string
  url?: string
  username: string
  password: string
}

export interface CredentialsTaskResponse {
  credentials: CredentialItem[]
}

export interface ContractTaskResponse {
  agreed: boolean
  agreed_at: string
}

export interface SocialMediaItem {
  platform: string
  handle: string
}

export interface SocialMediaTaskResponse {
  accounts: SocialMediaItem[]
}

export interface TeamContactItem {
  name: string
  role?: string
  email: string
  phone?: string
}

export interface TeamContactsTaskResponse {
  contacts: TeamContactItem[]
}

export interface DocumentReviewTaskResponse {
  acknowledged: boolean
  acknowledged_at: string
}

// ============================================
// ADMIN NOTIFICATIONS
// ============================================
export interface AdminNotification {
  id: string
  type: NotificationType
  title: string
  description: string | null
  source_type: string
  source_id: string
  project_id: string | null
  is_read: boolean
  created_at: string
  // Relationships
  project?: Project
}

// ============================================
// DISCOVERY FORMS
// ============================================
export interface DiscoveryFormTask {
  id: string
  task_type: ClientTaskType
  title: string
  description?: string
  task_config: TaskConfig
  required: boolean
}

export interface DiscoveryForm {
  id: string
  slug: string
  name: string
  description: string | null
  tasks: DiscoveryFormTask[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface DiscoverySubmission {
  id: string
  form_id: string
  project_id: string | null
  responses: Record<string, TaskResponseData>
  files: string[]
  status: DiscoveryStatus
  submitted_at: string
  // Relationships
  form?: DiscoveryForm
  project?: Project
}

// Budget Options Constant
export const BUDGET_OPTIONS = [
  '$1,000 - $2,500',
  '$2,501 - $5,000',
  '$5,001 - $10,000',
  '$10,001 - $20,000',
  '$20,001+',
] as const

export const BUDGET_VALUE_MAP: Record<string, number> = {
  '$1,000 - $2,500': 1750,
  '$2,501 - $5,000': 3750,
  '$5,001 - $10,000': 7500,
  '$10,001 - $20,000': 15000,
  '$20,001+': 25000,
}

// Max Repeater Limit
export const MAX_REPEATER_ITEMS = 10

// Task Type Metadata
export interface TaskTypeMetadata {
  type: ClientTaskType
  label: string
  description: string
  icon: string
  syncsTo: string | null
}

export const TASK_TYPE_METADATA: TaskTypeMetadata[] = [
  { type: 'blank', label: 'Blank Task', description: 'Generic task with title and instructions', icon: 'FileText', syncsTo: null },
  { type: 'url', label: 'Single URL', description: 'Request a single URL from the client', icon: 'Link', syncsTo: null },
  { type: 'budget', label: 'Budget', description: 'Budget range selection', icon: 'DollarSign', syncsTo: 'projects.project_value' },
  { type: 'client_info', label: 'Client Info', description: 'Contact information collection', icon: 'User', syncsTo: 'clients' },
  { type: 'project_info', label: 'Project Info', description: 'Project details collection', icon: 'Briefcase', syncsTo: 'projects' },
  { type: 'inspiration', label: 'Inspiration', description: 'Design references and inspiration links', icon: 'Lightbulb', syncsTo: null },
  { type: 'brand_assets', label: 'Brand Assets', description: 'Logo, brand files, and images', icon: 'Image', syncsTo: null },
  { type: 'links', label: 'Multiple Links', description: 'Collection of labeled URLs', icon: 'LinkIcon', syncsTo: null },
  { type: 'credentials', label: 'Credentials', description: 'Login credentials collection', icon: 'Key', syncsTo: null },
  { type: 'contract', label: 'Contract', description: 'Terms and agreement acceptance', icon: 'FileCheck', syncsTo: null },
  { type: 'social_media', label: 'Social Media', description: 'Social media handles', icon: 'Share2', syncsTo: null },
  { type: 'team_contacts', label: 'Team Contacts', description: 'Team member information', icon: 'Users', syncsTo: null },
  { type: 'document_review', label: 'Document Review', description: 'Document acknowledgment', icon: 'FileSearch', syncsTo: null },
]

export interface OnboardingTemplateField {
  name: string
  label: string
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'date' | 'url_list' | 'file'
  required: boolean
  placeholder?: string
  options?: string[]
  accept?: string
  multiple?: boolean
}

export interface OnboardingTemplate {
  id: string
  slug: string
  name: string
  description: string | null
  fields: OnboardingTemplateField[] // JSON array
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface OnboardingSubmission {
  id: string
  template_id: string
  project_id: string | null
  data: Record<string, any> // JSON object
  files: string[] // Storage paths
  status: SubmissionStatus
  submitted_at: string
  // Relationships
  template?: OnboardingTemplate
  project?: Project
}

export interface OnboardingLink {
  id: string
  link_id: string // The unique ID in the URL (e.g., "0vqy4w")
  template_id: string
  project_id: string | null
  submission_id: string | null // Set when form is submitted
  created_at: string
  // Relationships
  template?: OnboardingTemplate
  project?: Project
  submission?: OnboardingSubmission
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  date: string
  description: string | null
  category: string | null
  project_id: string | null
  source: string | null
  vendor: string | null
  created_at: string
  // Relationships
  project?: Project
}

export interface RecurringRevenue {
  id: string
  project_id: string | null
  client_id: string | null
  amount: number
  frequency: RevenueFrequency
  description: string | null
  is_active: boolean
  created_at: string
}

export interface Document {
  id: string
  path: string
  title: string
  project_id: string | null
  created_at: string
  updated_at: string
}

// ============================================
// API RESPONSE TYPES
// ============================================
export interface ApiResponse<T> {
  data: T | null
  error: {
    code: string
    message: string
  } | null
}

export interface ApiListResponse<T> {
  data: T[]
  count: number
  error: {
    code: string
    message: string
  } | null
}

// ============================================
// INBOX TYPES
// ============================================
export type InboxItemType =
  | 'new_submission'
  | 'client_task_done'
  | 'overdue_milestone'
  | 'overdue_task'
  | 'blocked_item'

export interface InboxItem {
  id: string
  type: InboxItemType
  priority: 'high' | 'medium' | 'low'
  title: string
  subtitle: string
  timestamp: string
  link: string
  source_id: string
  source_table: string
}

// ============================================
// FORM TYPES
// ============================================
export interface ProjectFormData {
  name: string
  client_id: string
  type?: ProjectType
  status: ProjectStatus
  description: string
  deliverables: string[]
  start_date: string
  target_end_date: string
  project_value: number | null
  is_recurring: boolean
}

export interface ClientFormData {
  name: string
  email: string
  phone: string
  company: string
}

export interface MilestoneFormData {
  name: string
  description: string
  due_date: string
  status: MilestoneStatus
}

export interface TaskFormData {
  title: string
  description: string
  milestone_id: string | null
  due_date: string
  status: TaskStatus
}

export interface ClientTaskFormData {
  title: string
  description: string
  priority: ClientTaskPriority
  status: ClientTaskStatus
  status_note: string
  due_date: string
  links: ClientTaskLink[]
}

export interface TransactionFormData {
  type: TransactionType
  amount: number
  date: string
  description: string
  category: string
  project_id: string | null
  source: string
  vendor: string
}
