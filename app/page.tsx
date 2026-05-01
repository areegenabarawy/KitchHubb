'use client'

import { useState, useMemo } from 'react'
import { LogOut, Settings, User, Home, ShoppingCart, FileText, CreditCard, BarChart3, Shield, MapPin, MessageCircle, X, Eye, EyeOff, Plus, Edit2, Trash2, Send, CheckCircle, Clock, TrendingUp, Download, Calendar, ChefHat, Zap, AlertCircle, Phone, BarChart4 } from 'lucide-react'

interface Kitchen {
  id: number
  ownerId: number
  name: string
  location: string
  price: number
  capacity: number
  isVerified: boolean
  availableServices: string[]
  description: string
  cuisineType: string
  amenities: string[]
}

interface User {
  id: number
  email: string
  password: string
  role: 'owner' | 'operator' | 'admin'
  name: string
  businessName?: string
}

interface Booking {
  id: number
  kitchenId: number
  tenantId: number
  operatorId: number
  status: 'pending' | 'approved' | 'rejected'
  selectedServices: string[]
  totalPrice: number
  startDate: string
  endDate: string
}

interface Message {
  id: number
  senderId: number
  receiverId: number
  text: string
  timestamp: number
}

interface Contract {
  id: number
  contractId: string
  bookingId: number
  invoiceId: string
  transactionId: string
  ownerId: number
  operatorId: number
  kitchenId: number
  status: 'awaiting_signatures' | 'active' | 'completed' | 'disputed'
  startDate: string
  endDate: string
  monthlyRent: number
  ownerSigned: boolean
  operatorSigned: boolean
  uploadedContractFile: boolean
  flaggedReason?: string
  flaggedStatus?: 'open' | 'resolved'
}

interface Payment {
  id: number
  bookingId: number
  contractId: string
  transactionId: string
  kitchenId: number
  ownerId: number
  operatorId: number
  amount: number
  status: 'pending' | 'paid' | 'overdue'
  dueDate: string
  invoiceNumber: string
}

interface PlatformTransaction {
  id: number
  transactionId: string
  bookingId: number
  contractId: string
  invoiceId: string
  ownerId: number
  operatorId: number
  kitchenId: number
  totalAmount: number
  commission: number
  netPayout: number
  status: 'pending' | 'processed' | 'completed'
  date: string
}

interface Payout {
  id: number
  payoutId: string
  transactionId: string
  operatorId: number
  amount: number
  status: 'pending' | 'paid'
  date: string
}

const SERVICE_COSTS: { [key: string]: number } = {
  'Chef Provision': 5000,
  'Staff Hiring': 3000,
  'Ingredient Supply': 8000,
  'Cleaning Services': 2000,
}

const LOCATIONS = ['New Cairo', 'Maadi', 'Nasr City', 'Sheikh Zayed', 'Alexandria', 'Cairo Downtown', 'Heliopolis']
const CUISINE_TYPES = ['Mediterranean', 'Egyptian', 'Asian', 'European', 'Mixed']
const AMENITIES_OPTIONS = ['3-Phase Power', 'Gas Stove', 'Freezer', 'Storage', 'Dual Ovens', 'Prep Station', 'Loading Dock', 'Industrial Equipment', 'Sink']

const INITIAL_KITCHENS: Kitchen[] = [
  {
    id: 1,
    ownerId: 2,
    name: 'Downtown Kitchen Hub',
    location: 'Cairo Downtown',
    price: 35000,
    capacity: 500,
    isVerified: true,
    availableServices: ['Chef Provision', 'Staff Hiring'],
    description: 'Modern commercial kitchen with 3-phase power, full gas setup',
    cuisineType: 'Mediterranean',
    amenities: ['3-Phase Power', 'Gas Stove', 'Freezer', 'Storage'],
  },
  {
    id: 2,
    ownerId: 2,
    name: 'Premium New Cairo Space',
    location: 'New Cairo',
    price: 45000,
    capacity: 800,
    isVerified: true,
    availableServices: ['Chef Provision', 'Ingredient Supply', 'Cleaning Services'],
    description: 'Premium kitchen with full amenities and delivery ready',
    cuisineType: 'Asian',
    amenities: ['3-Phase Power', 'Dual Ovens', 'Prep Station', 'Loading Dock'],
  },
  {
    id: 3,
    ownerId: 2,
    name: 'Maadi Commercial Kitchen',
    location: 'Maadi',
    price: 28000,
    capacity: 400,
    isVerified: true,
    availableServices: ['Staff Hiring', 'Cleaning Services'],
    description: 'Reliable kitchen space in Maadi with great accessibility',
    cuisineType: 'Egyptian',
    amenities: ['Gas Stove', 'Freezer', 'Sink', 'Storage'],
  },
  {
    id: 4,
    ownerId: 2,
    name: 'Nasr City Culinary Space',
    location: 'Nasr City',
    price: 42000,
    capacity: 700,
    isVerified: true,
    availableServices: ['Chef Provision', 'Staff Hiring'],
    description: 'Modern kitchen with state-of-the-art equipment',
    cuisineType: 'European',
    amenities: ['3-Phase Power', 'Industrial Equipment', 'Storage'],
  },
  {
    id: 5,
    ownerId: 2,
    name: 'Sheikh Zayed Premium',
    location: 'Sheikh Zayed',
    price: 52000,
    capacity: 900,
    isVerified: false,
    availableServices: ['Chef Provision', 'Ingredient Supply'],
    description: 'Luxury kitchen space awaiting verification',
    cuisineType: 'Mixed',
    amenities: ['3-Phase Power', 'Dual Ovens', 'Prep Station', 'Loading Dock', 'Industrial Equipment'],
  },
  {
    id: 6,
    ownerId: 2,
    name: 'Heliopolis Kitchen Complex',
    location: 'Heliopolis',
    price: 38000,
    capacity: 600,
    isVerified: true,
    availableServices: ['Chef Provision', 'Cleaning Services'],
    description: 'Well-equipped kitchen in prime location',
    cuisineType: 'Mediterranean',
    amenities: ['3-Phase Power', 'Gas Stove', 'Prep Station', 'Storage'],
  },
  {
    id: 7,
    ownerId: 2,
    name: 'Alexandria Port Kitchen',
    location: 'Alexandria',
    price: 32000,
    capacity: 550,
    isVerified: true,
    availableServices: ['Staff Hiring', 'Ingredient Supply'],
    description: 'Seafood-ready kitchen with direct supply access',
    cuisineType: 'Asian',
    amenities: ['3-Phase Power', 'Dual Ovens', 'Freezer', 'Loading Dock'],
  },
  // Second operator kitchens
  {
    id: 8,
    ownerId: 4,
    name: 'Zamalek Premium Space',
    location: 'Zamalek',
    price: 48000,
    capacity: 750,
    isVerified: true,
    availableServices: ['Chef Provision', 'Cleaning Services'],
    description: 'Upscale kitchen in prime island location',
    cuisineType: 'Mediterranean',
    amenities: ['3-Phase Power', 'Dual Ovens', 'Loading Dock', 'Industrial Equipment'],
  },
  {
    id: 9,
    ownerId: 4,
    name: 'Mohandessin Modern Kitchen',
    location: 'Mohandessin',
    price: 36000,
    capacity: 550,
    isVerified: true,
    availableServices: ['Chef Provision', 'Staff Hiring', 'Cleaning Services'],
    description: 'Modern equipped kitchen in central location',
    cuisineType: 'European',
    amenities: ['3-Phase Power', 'Dual Ovens', 'Prep Station', 'Storage'],
  },
]

const INITIAL_USERS: User[] = [
  { id: 1, email: 'admin@kitchhub.com', password: 'admin123', role: 'admin', name: 'Platform Admin' },
  { id: 2, email: 'operator@kitchhub.com', password: 'operator123', role: 'operator', name: 'Ahmed Hassan', businessName: 'Hassan Kitchens' },
  { id: 3, email: 'owner@kitchhub.com', password: 'owner123', role: 'owner', name: 'Omar Abdelrahman', businessName: 'Omar Restaurant Group' },
  { id: 4, email: 'mariam@kitchhub.com', password: 'mariam123', role: 'operator', name: 'Mariam Hassan', businessName: 'Mariam Hospitality' },
]

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 1,
    kitchenId: 1,
    tenantId: 3,
    operatorId: 2,
    status: 'approved',
    selectedServices: ['Chef Provision'],
    totalPrice: 40000,
    startDate: '2024-05-01',
    endDate: '2024-05-31',
  },
  {
    id: 2,
    kitchenId: 1,
    tenantId: 3,
    operatorId: 2,
    status: 'pending',
    selectedServices: ['Staff Hiring', 'Cleaning Services'],
    totalPrice: 51000,
    startDate: '2024-05-15',
    endDate: '2024-06-14',
  },
  {
    id: 3,
    kitchenId: 2,
    tenantId: 3,
    operatorId: 2,
    status: 'approved',
    selectedServices: ['Cleaning Services'],
    totalPrice: 30000,
    startDate: '2024-04-20',
    endDate: '2024-05-20',
  },
  {
    id: 4,
    kitchenId: 3,
    tenantId: 3,
    operatorId: 2,
    status: 'approved',
    selectedServices: ['Staff Hiring'],
    totalPrice: 31000,
    startDate: '2024-05-10',
    endDate: '2024-06-09',
  },
  {
    id: 5,
    kitchenId: 4,
    tenantId: 3,
    operatorId: 2,
    status: 'approved',
    selectedServices: ['Chef Provision'],
    totalPrice: 47000,
    startDate: '2024-04-15',
    endDate: '2024-05-15',
  },
  {
    id: 6,
    kitchenId: 5,
    tenantId: 3,
    operatorId: 2,
    status: 'pending',
    selectedServices: ['Chef Provision', 'Ingredient Supply'],
    totalPrice: 65000,
    startDate: '2024-06-01',
    endDate: '2024-06-30',
  },
  {
    id: 7,
    kitchenId: 8,
    tenantId: 3,
    operatorId: 4,
    status: 'approved',
    selectedServices: ['Chef Provision'],
    totalPrice: 48000,
    startDate: '2024-05-05',
    endDate: '2024-06-04',
  },
]

const INITIAL_MESSAGES: Message[] = [
  // Owner to Operator Ahmed
  { id: 1, senderId: 3, receiverId: 2, text: 'Hi Ahmed, interested in booking Downtown Kitchen Hub', timestamp: Date.now() - 86400000 },
  { id: 2, senderId: 2, receiverId: 3, text: 'Great! What dates do you need?', timestamp: Date.now() - 86100000 },
  { id: 3, senderId: 3, receiverId: 2, text: 'May 1-31, with Chef Provision service', timestamp: Date.now() - 85800000 },
  { id: 4, senderId: 2, receiverId: 3, text: 'Perfect! Total will be 40,000 EGP. Ready to book?', timestamp: Date.now() - 85500000 },
  { id: 5, senderId: 3, receiverId: 2, text: 'Yes! Booking now', timestamp: Date.now() - 85200000 },
  { id: 6, senderId: 2, receiverId: 3, text: 'Awesome! Looking forward to working with you.', timestamp: Date.now() - 84900000 },
  // Owner to Operator Mariam (Second operator)
  { id: 17, senderId: 3, receiverId: 4, text: 'Hi Mariam, your Zamalek kitchen looks amazing', timestamp: Date.now() - 172800000 },
  { id: 18, senderId: 4, receiverId: 3, text: 'Thanks Omar! Yes, it\'s in a premium location. Interested in booking?', timestamp: Date.now() - 172500000 },
  { id: 19, senderId: 3, receiverId: 4, text: 'Definitely! Can I book for May 5-June 4 with Chef Provision?', timestamp: Date.now() - 172200000 },
  { id: 20, senderId: 4, receiverId: 3, text: 'Perfect timing! That will be 48,000 EGP. Let me process this for you.', timestamp: Date.now() - 171900000 },
  // Operator to Admin Support
  { id: 7, senderId: 2, receiverId: 1, text: 'Hi, I have a question about the Sheikh Zayed kitchen listing. When will the verification be complete?', timestamp: Date.now() - 172800000 },
  { id: 8, senderId: 1, receiverId: 2, text: 'Hi Ahmed! Thanks for the inquiry. Your Sheikh Zayed listing is in our verification queue. We should have it completed within 3-5 business days.', timestamp: Date.now() - 172500000 },
  { id: 9, senderId: 2, receiverId: 1, text: 'Thanks! Also, can you help with a payment issue on one of my payouts?', timestamp: Date.now() - 172200000 },
  { id: 10, senderId: 1, receiverId: 2, text: 'Of course! Please provide the payout ID and I\'ll look into it right away.', timestamp: Date.now() - 171900000 },
  // Support messages to admin from others
  { id: 11, senderId: 3, receiverId: 1, text: 'Hi, I have a question about the payment terms for my bookings', timestamp: Date.now() - 172800000 },
  { id: 12, senderId: 1, receiverId: 3, text: 'Hi Omar! Payment terms are 50% upfront, 50% on booking start. Is there anything specific you need help with?', timestamp: Date.now() - 172500000 },
  { id: 13, senderId: 3, receiverId: 1, text: 'Got it, thanks! One more thing - can I book the Sheikh Zayed kitchen?', timestamp: Date.now() - 172200000 },
  { id: 14, senderId: 1, receiverId: 3, text: 'That kitchen is pending verification but should be ready soon. I can add you to the waitlist!', timestamp: Date.now() - 171900000 },
  { id: 15, senderId: 4, receiverId: 1, text: 'Hi, when will my kitchen listing be verified? It\'s been 5 days', timestamp: Date.now() - 259200000 },
  { id: 16, senderId: 1, receiverId: 4, text: 'Hi Mariam! Thanks for listing with us. Your verification is in progress. We should have an update within 2 days.', timestamp: Date.now() - 258900000 },
]

const INITIAL_PLATFORM_TRANSACTIONS: PlatformTransaction[] = [
  {
    id: 1,
    transactionId: 'TXN-2024-001',
    bookingId: 1,
    contractId: 'CON-001',
    invoiceId: 'INV-2024-001',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 1,
    totalAmount: 40000,
    commission: 6000,
    netPayout: 34000,
    status: 'completed',
    date: '2024-05-10',
  },
  {
    id: 2,
    transactionId: 'TXN-2024-002',
    bookingId: 2,
    contractId: 'CON-003',
    invoiceId: 'INV-2024-002',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 1,
    totalAmount: 51000,
    commission: 7650,
    netPayout: 43350,
    status: 'pending',
    date: '2024-05-22',
  },
  {
    id: 3,
    transactionId: 'TXN-2024-003',
    bookingId: 3,
    contractId: 'CON-002',
    invoiceId: 'INV-2024-003',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 2,
    totalAmount: 30000,
    commission: 4500,
    netPayout: 25500,
    status: 'completed',
    date: '2024-04-25',
  },
  {
    id: 4,
    transactionId: 'TXN-2024-004',
    bookingId: 4,
    contractId: 'CON-004',
    invoiceId: 'INV-2024-004',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 3,
    totalAmount: 31000,
    commission: 4650,
    netPayout: 26350,
    status: 'completed',
    date: '2024-05-20',
  },
  {
    id: 5,
    transactionId: 'TXN-2024-005',
    bookingId: 5,
    contractId: 'CON-005',
    invoiceId: 'INV-2024-005',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 4,
    totalAmount: 47000,
    commission: 7050,
    netPayout: 39950,
    status: 'completed',
    date: '2024-04-30',
  },
  {
    id: 6,
    transactionId: 'TXN-2024-006',
    bookingId: 7,
    contractId: 'CON-006',
    invoiceId: 'INV-2024-006',
    ownerId: 3,
    operatorId: 4,
    kitchenId: 8,
    totalAmount: 48000,
    commission: 7200,
    netPayout: 40800,
    status: 'completed',
    date: '2024-05-15',
  },
]

const INITIAL_PAYOUTS: Payout[] = [
  {
    id: 1,
    payoutId: 'PAYOUT-001',
    transactionId: 'TXN-2024-001',
    operatorId: 2,
    amount: 34000,
    status: 'paid',
    date: '2024-05-15',
  },
  {
    id: 2,
    payoutId: 'PAYOUT-002',
    transactionId: 'TXN-2024-003',
    operatorId: 2,
    amount: 25500,
    status: 'paid',
    date: '2024-05-05',
  },
  {
    id: 3,
    payoutId: 'PAYOUT-003',
    transactionId: 'TXN-2024-004',
    operatorId: 2,
    amount: 26350,
    status: 'paid',
    date: '2024-05-25',
  },
  {
    id: 4,
    payoutId: 'PAYOUT-004',
    transactionId: 'TXN-2024-005',
    operatorId: 2,
    amount: 39950,
    status: 'paid',
    date: '2024-05-08',
  },
  {
    id: 5,
    payoutId: 'PAYOUT-005',
    transactionId: 'TXN-2024-002',
    operatorId: 2,
    amount: 43350,
    status: 'pending',
    date: '2024-05-28',
  },
  {
    id: 6,
    payoutId: 'PAYOUT-006',
    transactionId: 'TXN-2024-006',
    operatorId: 4,
    amount: 40800,
    status: 'paid',
    date: '2024-05-22',
  },
]

const INITIAL_CONTRACTS: Contract[] = [
  {
    id: 1,
    contractId: 'CON-001',
    bookingId: 1,
    invoiceId: 'INV-2024-001',
    transactionId: 'TXN-2024-001',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 1,
    status: 'active',
    startDate: '2024-05-01',
    endDate: '2024-05-31',
    monthlyRent: 35000,
    ownerSigned: true,
    operatorSigned: true,
    uploadedContractFile: true,
  },
  {
    id: 2,
    contractId: 'CON-002',
    bookingId: 3,
    invoiceId: 'INV-2024-003',
    transactionId: 'TXN-2024-003',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 2,
    status: 'active',
    startDate: '2024-04-20',
    endDate: '2024-05-20',
    monthlyRent: 45000,
    ownerSigned: true,
    operatorSigned: true,
    uploadedContractFile: true,
  },
  {
    id: 3,
    contractId: 'CON-003',
    bookingId: 2,
    invoiceId: 'INV-2024-002',
    transactionId: 'TXN-2024-002',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 1,
    status: 'awaiting_signatures',
    startDate: '2024-05-15',
    endDate: '2024-06-14',
    monthlyRent: 35000,
    ownerSigned: true,
    operatorSigned: false,
    uploadedContractFile: false,
  },
  {
    id: 4,
    contractId: 'CON-004',
    bookingId: 4,
    invoiceId: 'INV-2024-004',
    transactionId: 'TXN-2024-004',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 3,
    status: 'active',
    startDate: '2024-05-10',
    endDate: '2024-06-09',
    monthlyRent: 28000,
    ownerSigned: true,
    operatorSigned: true,
    uploadedContractFile: false,
  },
  {
    id: 5,
    contractId: 'CON-005',
    bookingId: 5,
    invoiceId: 'INV-2024-005',
    transactionId: 'TXN-2024-005',
    ownerId: 3,
    operatorId: 2,
    kitchenId: 4,
    status: 'active',
    startDate: '2024-04-15',
    endDate: '2024-05-15',
    monthlyRent: 42000,
    ownerSigned: true,
    operatorSigned: true,
    uploadedContractFile: false,
  },
  {
    id: 6,
    contractId: 'CON-006',
    bookingId: 7,
    invoiceId: 'INV-2024-006',
    transactionId: 'TXN-2024-006',
    ownerId: 3,
    operatorId: 4,
    kitchenId: 8,
    status: 'active',
    startDate: '2024-05-05',
    endDate: '2024-06-04',
    monthlyRent: 48000,
    ownerSigned: true,
    operatorSigned: true,
    uploadedContractFile: true,
  },
]

const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 1,
    bookingId: 1,
    contractId: 'CON-001',
    transactionId: 'TXN-2024-001',
    kitchenId: 1,
    ownerId: 3,
    operatorId: 2,
    amount: 40000,
    status: 'paid',
    dueDate: '2024-05-10',
    invoiceNumber: 'INV-2024-001',
  },
  {
    id: 2,
    bookingId: 2,
    contractId: 'CON-003',
    transactionId: 'TXN-2024-002',
    kitchenId: 1,
    ownerId: 3,
    operatorId: 2,
    amount: 51000,
    status: 'pending',
    dueDate: '2024-05-22',
    invoiceNumber: 'INV-2024-002',
  },
  {
    id: 3,
    bookingId: 3,
    contractId: 'CON-002',
    transactionId: 'TXN-2024-003',
    kitchenId: 2,
    ownerId: 3,
    operatorId: 2,
    amount: 30000,
    status: 'paid',
    dueDate: '2024-04-25',
    invoiceNumber: 'INV-2024-003',
  },
  {
    id: 4,
    bookingId: 4,
    contractId: 'CON-004',
    transactionId: 'TXN-2024-004',
    kitchenId: 3,
    ownerId: 3,
    operatorId: 2,
    amount: 31000,
    status: 'paid',
    dueDate: '2024-05-20',
    invoiceNumber: 'INV-2024-004',
  },
  {
    id: 5,
    bookingId: 5,
    contractId: 'CON-005',
    transactionId: 'TXN-2024-005',
    kitchenId: 4,
    ownerId: 3,
    operatorId: 2,
    amount: 47000,
    status: 'paid',
    dueDate: '2024-04-30',
    invoiceNumber: 'INV-2024-005',
  },
  {
    id: 6,
    bookingId: 7,
    contractId: 'CON-006',
    transactionId: 'TXN-2024-006',
    kitchenId: 8,
    ownerId: 3,
    operatorId: 4,
    amount: 48000,
    status: 'paid',
    dueDate: '2024-05-15',
    invoiceNumber: 'INV-2024-006',
  },
]

const DEMO_USERS: User[] = [
  { id: 1, email: 'admin@kitchhub.com', password: 'admin123', role: 'admin', name: 'Admin Manager' },
  { id: 2, email: 'operator@kitchhub.com', password: 'operator123', role: 'operator', name: 'Ahmed Hassan', businessName: 'Hassan Kitchens' },
  { id: 3, email: 'owner@kitchhub.com', password: 'owner123', role: 'owner', name: 'Omar Abdelrahman', businessName: 'Omar Restaurant Group' },
]

export default function KitchHubApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<'owner' | 'operator' | 'admin'>('owner')
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [currentView, setCurrentView] = useState('landing')
  const [users, setUsers] = useState(INITIAL_USERS)
  const [kitchens, setKitchens] = useState(INITIAL_KITCHENS)
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS)
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [contracts, setContracts] = useState(INITIAL_CONTRACTS)
  const [payments, setPayments] = useState(INITIAL_PAYMENTS)
  const [platformTransactions, setPlatformTransactions] = useState(INITIAL_PLATFORM_TRANSACTIONS)
  const [payouts, setPayouts] = useState(INITIAL_PAYOUTS)
  const [flaggedContracts, setFlaggedContracts] = useState<Contract[]>([])
  const [showContractModal, setShowContractModal] = useState(false)
  const [viewingContract, setViewingContract] = useState<Contract | null>(null)
  
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; errors?: string[] } | null>(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [authForm, setAuthForm] = useState({ fullName: '', businessName: '', email: '', password: '', passwordConfirm: '' })
  const [authErrors, setAuthErrors] = useState<{ [key: string]: string }>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [selectedKitchen, setSelectedKitchen] = useState<Kitchen | null>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingServices, setBookingServices] = useState<string[]>([])
  const [selectedChat, setSelectedChat] = useState<number | null>(() => {
    // For operator demo account, auto-open first conversation with owner
    if (currentUser?.id === 2) return 3
    // For owner demo account, auto-open first conversation with operator Ahmed
    if (currentUser?.id === 3) return 2
    return null
  })
  const [messageInput, setMessageInput] = useState('')
  const [editingKitchen, setEditingKitchen] = useState<Kitchen | null>(null)
  const [kitchenForm, setKitchenForm] = useState({ name: '', location: '', price: '', capacity: '', cuisineType: '', services: [] as string[], amenities: [] as string[] })
  const [kitchenErrors, setKitchenErrors] = useState<{ [key: string]: string }>({})
  const [showKitchenModal, setShowKitchenModal] = useState(false)
  const [loadingPaymentId, setLoadingPaymentId] = useState<number | null>(null)
  const [marketplaceFilters, setMarketplaceFilters] = useState({
    location: '',
    maxPrice: 55000,
    minCapacity: 0,
    cuisineType: '',
    verifiedOnly: false,
  })

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info', errors?: string[]) => {
    setToast({ message, type, errors })
    setTimeout(() => setToast(null), 4000)
  }

  const handleSignUp = () => {
    const errors: { [key: string]: string } = {}
    
    if (!authForm.fullName.trim()) errors.fullName = 'Full name is required'
    if (!authForm.email.trim()) errors.email = 'Email is required'
    if (!authForm.password) errors.password = 'Password is required'
    if (authForm.password.length < 8 && authForm.password) errors.password = 'Password must be at least 8 characters'
    if (authForm.password !== authForm.passwordConfirm && authForm.password) errors.passwordConfirm = 'Passwords do not match'

    if (Object.keys(errors).length > 0) {
      setAuthErrors(errors)
      showToast('Please fix the errors below', 'error', Object.values(errors))
      return
    }

    const newUser: User = {
      id: Math.max(...users.map(u => u.id), 0) + 1,
      email: authForm.email,
      password: authForm.password,
      role: userRole,
      name: authForm.fullName,
      businessName: authForm.businessName || 'Independent',
    }
    setUsers([...users, newUser])
    setCurrentUser(newUser)
    setUserRole(userRole)
    setIsLoggedIn(true)
    setShowAuthModal(false)
    setCurrentView('dashboard')
    showToast('Account created successfully!', 'success')
    setAuthForm({ fullName: '', businessName: '', email: '', password: '', passwordConfirm: '' })
    setAuthErrors({})
  }

  const handleLogin = () => {
    const errors: { [key: string]: string } = {}
    
    if (!authForm.email.trim()) errors.email = 'Email is required'
    if (!authForm.password) errors.password = 'Password is required'

    if (Object.keys(errors).length > 0) {
      setAuthErrors(errors)
      showToast('Please enter your email and password', 'error', Object.values(errors))
      return
    }

    const user = users.find(u => u.email === authForm.email && u.password === authForm.password)
    if (!user) {
      const loginError = 'Invalid email or password'
      setAuthErrors({ credentials: loginError })
      showToast(loginError, 'error', [loginError])
      return
    }
    
    // For demo users, load full demo data
    if (user.email === 'owner@kitchhub.com' || user.email === 'operator@kitchhub.com' || user.email === 'admin@kitchhub.com') {
      setBookings(INITIAL_BOOKINGS)
      setMessages(INITIAL_MESSAGES)
      setContracts(INITIAL_CONTRACTS)
      setPayments(INITIAL_PAYMENTS)
      setKitchens(INITIAL_KITCHENS)
    }
    
    setCurrentUser(user)
    setUserRole(user.role)
    setIsLoggedIn(true)
    setShowAuthModal(false)
    setCurrentView('dashboard')
    showToast('Logged in successfully!', 'success')
    setAuthForm({ fullName: '', businessName: '', email: '', password: '', passwordConfirm: '' })
    setAuthErrors({})
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setCurrentUser(null)
    setCurrentView('landing')
    setShowProfileDropdown(false)
    showToast('Logged out', 'info')
  }

  const handleBookNow = () => {
    if (!selectedKitchen) return
    const basePrice = selectedKitchen.price
    const serviceCost = bookingServices.reduce((sum, service) => sum + (SERVICE_COSTS[service] || 0), 0)
    const totalPrice = basePrice + serviceCost

    const newBooking: Booking = {
      id: Math.max(...bookings.map(b => b.id), 0) + 1,
      kitchenId: selectedKitchen.id,
      tenantId: currentUser!.id,
      operatorId: selectedKitchen.ownerId,
      status: 'pending',
      selectedServices: bookingServices,
      totalPrice,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    }
    setBookings([...bookings, newBooking])
    
    const newPayment: Payment = {
      id: Math.max(...payments.map(p => p.id), 0) + 1,
      bookingId: newBooking.id,
      kitchenId: selectedKitchen.id,
      amount: totalPrice,
      status: 'pending',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    }
    setPayments([...payments, newPayment])
    
    showToast('Booking request submitted!', 'success')
    setShowBookingModal(false)
    setBookingServices([])
    setSelectedKitchen(null)
  }

  const handleApproveBooking = (bookingId: number) => {
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: 'approved' } : b))
    
    if (!contracts.find(c => c.bookingId === bookingId)) {
      const newContract: Contract = {
        id: Math.max(...contracts.map(c => c.id), 0) + 1,
        bookingId,
        status: 'pending',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }
      setContracts([...contracts, newContract])
    }
    showToast('Booking approved!', 'success')
  }

  const handleRejectBooking = (bookingId: number) => {
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: 'rejected' } : b))
    showToast('Booking rejected', 'info')
  }

  const handleCancelBooking = (bookingId: number) => {
    setBookings(bookings.filter(b => b.id !== bookingId))
    showToast('Booking cancelled', 'info')
  }

  const handleVerifyKitchen = (kitchenId: number) => {
    setKitchens(kitchens.map(k => k.id === kitchenId ? { ...k, isVerified: true } : k))
    showToast('Kitchen verified!', 'success')
  }

  const handleRejectKitchen = (kitchenId: number) => {
    setKitchens(kitchens.filter(k => k.id !== kitchenId))
    showToast('Kitchen rejected', 'info')
  }

  const handleSaveKitchen = () => {
    const errors: { [key: string]: string } = {}
    
    if (!kitchenForm.name.trim()) errors.name = 'Kitchen name is required'
    if (!kitchenForm.location) errors.location = 'Location is required'
    if (!kitchenForm.price) errors.price = 'Price is required'
    if (isNaN(parseInt(kitchenForm.price))) errors.price = 'Price must be a number'
    if (!kitchenForm.capacity) errors.capacity = 'Capacity is required'
    if (isNaN(parseInt(kitchenForm.capacity))) errors.capacity = 'Capacity must be a number'
    if (!kitchenForm.cuisineType) errors.cuisineType = 'Cuisine type is required'

    if (Object.keys(errors).length > 0) {
      setKitchenErrors(errors)
      showToast('Please fix the errors below', 'error', Object.values(errors))
      return
    }

    if (editingKitchen) {
      setKitchens(kitchens.map(k => k.id === editingKitchen.id ? {
        ...k,
        name: kitchenForm.name,
        location: kitchenForm.location,
        price: parseInt(kitchenForm.price),
        capacity: parseInt(kitchenForm.capacity),
        cuisineType: kitchenForm.cuisineType,
        availableServices: kitchenForm.services,
        amenities: kitchenForm.amenities,
      } : k))
      showToast('Kitchen updated!', 'success')
    } else {
      const newKitchen: Kitchen = {
        id: Math.max(...kitchens.map(k => k.id), 0) + 1,
        ownerId: currentUser!.id,
        name: kitchenForm.name,
        location: kitchenForm.location,
        price: parseInt(kitchenForm.price),
        capacity: parseInt(kitchenForm.capacity),
        isVerified: false,
        availableServices: kitchenForm.services,
        cuisineType: kitchenForm.cuisineType,
        amenities: kitchenForm.amenities,
        description: 'Professional kitchen space',
      }
      setKitchens([...kitchens, newKitchen])
      showToast('Kitchen added successfully!', 'success')
    }
    setShowKitchenModal(false)
    setEditingKitchen(null)
    setKitchenForm({ name: '', location: '', price: '', capacity: '', cuisineType: '', services: [], amenities: [] })
    setKitchenErrors({})
  }

  const handleDeleteKitchen = (kitchenId: number) => {
    setKitchens(kitchens.filter(k => k.id !== kitchenId))
    showToast('Kitchen deleted', 'info')
  }

  const handleEditKitchen = (kitchen: Kitchen) => {
    setEditingKitchen(kitchen)
    setKitchenForm({
      name: kitchen.name,
      location: kitchen.location,
      price: kitchen.price.toString(),
      capacity: kitchen.capacity.toString(),
      cuisineType: kitchen.cuisineType,
      services: kitchen.availableServices,
      amenities: kitchen.amenities,
    })
    setShowKitchenModal(true)
  }

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedChat) return
    const newMessage: Message = {
      id: Math.max(...messages.map(m => m.id), 0) + 1,
      senderId: currentUser!.id,
      receiverId: selectedChat,
      text: messageInput,
      timestamp: Date.now(),
    }
    setMessages([...messages, newMessage])
    showToast('Message sent!', 'success')
    setMessageInput('')
  }

  const handleSignContract = (contractId: number) => {
    setContracts(contracts.map(c => c.id === contractId ? { ...c, status: 'active' } : c))
    showToast('Contract signed!', 'success')
  }

  const handlePayNow = (paymentId: number) => {
    setLoadingPaymentId(paymentId)
    setTimeout(() => {
      setPayments(payments.map(p => p.id === paymentId ? { ...p, status: 'paid' } : p))
      setLoadingPaymentId(null)
      showToast('Payment successful!', 'success')
    }, 1000)
  }

  // Computed values
  const userBookings = useMemo(() => bookings.filter(b => b.tenantId === currentUser?.id), [bookings, currentUser])
  const operatorBookings = useMemo(() => bookings.filter(b => {
    const kitchen = kitchens.find(k => k.id === b.kitchenId)
    return kitchen?.ownerId === currentUser?.id
  }), [bookings, kitchens, currentUser])
  const operatorKitchens = useMemo(() => kitchens.filter(k => k.ownerId === currentUser?.id), [kitchens, currentUser])
  const userConversations = useMemo(() => {
    const convos = new Set<number>()
    messages.forEach(m => {
      if (m.senderId === currentUser?.id) convos.add(m.receiverId)
      if (m.receiverId === currentUser?.id) convos.add(m.senderId)
    })
    return Array.from(convos)
  }, [messages, currentUser])

  const adminConversations = useMemo(() => {
    // For admin, only show conversations with users contacting support (id 3 = Omar and id 4 = Mariam)
    return [3, 4].filter(userId => messages.some(m => (m.senderId === userId && m.receiverId === 1) || (m.senderId === 1 && m.receiverId === userId)))
  }, [messages])

  const filteredKitchens = useMemo(() => {
    return kitchens.filter(k => {
      if (marketplaceFilters.location && k.location !== marketplaceFilters.location) return false
      if (k.price > marketplaceFilters.maxPrice) return false
      if (k.capacity < marketplaceFilters.minCapacity) return false
      if (marketplaceFilters.cuisineType && k.cuisineType !== marketplaceFilters.cuisineType) return false
      if (marketplaceFilters.verifiedOnly && !k.isVerified) return false
      return true
    })
  }, [kitchens, marketplaceFilters])

  const pendingVerificationKitchens = kitchens.filter(k => !k.isVerified)
  const operatorRevenue = operatorBookings.filter(b => b.status === 'approved').reduce((sum, b) => sum + b.totalPrice, 0)
  const operatorOccupancy = operatorKitchens.length > 0 ? Math.round(operatorBookings.filter(b => b.status === 'approved').length / operatorKitchens.length * 100) : 0

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">KitchHub</h1>
          </div>
        </header>

        {currentView === 'landing' && (
          <main className="flex-1 px-6 py-12">
            <div className="max-w-6xl mx-auto">
              {/* Hero Section */}
              <div className="text-center mb-20">
                <h2 className="text-5xl font-bold text-slate-900 mb-4">KitchHub – The Cloud Kitchen Marketplace</h2>
                <p className="text-xl text-slate-600 mb-12">Connect, book, and manage commercial kitchens effortlessly across Egypt</p>
                
                {/* Platform Stats */}
                <div className="grid grid-cols-4 gap-6 mb-16">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <p className="text-slate-600 text-sm mb-2">Active Kitchens</p>
                    <p className="text-3xl font-bold text-teal-600">{kitchens.length}</p>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <p className="text-slate-600 text-sm mb-2">Active Bookings</p>
                    <p className="text-3xl font-bold text-teal-600">{bookings.filter(b => b.status === 'approved').length}</p>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <p className="text-slate-600 text-sm mb-2">Total Users</p>
                    <p className="text-3xl font-bold text-teal-600">{users.length}</p>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <p className="text-slate-600 text-sm mb-2">Platform Revenue</p>
                    <p className="text-3xl font-bold text-teal-600">{(payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0) / 1000).toFixed(0)}K EGP</p>
                  </div>
                </div>

                {/* Main CTAs */}
                <div className="grid grid-cols-2 gap-6 mb-8 max-w-2xl mx-auto">
                  <button
                    onClick={() => {
                      setUserRole('owner')
                      setAuthMode('signup')
                      setShowAuthModal(true)
                    }}
                    className="px-8 py-4 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl hover:from-teal-700 hover:to-cyan-700 transition font-semibold shadow-lg"
                  >
                    Find a Kitchen
                  </button>
                  <button
                    onClick={() => {
                      setUserRole('operator')
                      setAuthMode('signup')
                      setShowAuthModal(true)
                    }}
                    className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 transition font-semibold shadow-lg"
                  >
                    List Your Space
                  </button>
                </div>

                {/* Admin Button */}
                <button
                  onClick={() => {
                    setUserRole('admin')
                    setAuthMode('login')
                    setShowAuthModal(true)
                  }}
                  className="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition text-sm"
                >
                  Admin Access
                </button>
              </div>
            </div>
          </main>
        )}

        {/* Auth Modal */}
        {showAuthModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900">{authMode === 'login' ? 'Login' : 'Sign Up'}</h3>
                <button onClick={() => { setShowAuthModal(false); setAuthErrors({}) }} className="text-slate-500 hover:text-slate-700">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => { setAuthMode('login'); setAuthErrors({}) }}
                  className={`flex-1 py-2 px-4 rounded-md transition font-medium ${authMode === 'login' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-600'}`}
                >
                  Login
                </button>
                <button
                  onClick={() => { setAuthMode('signup'); setAuthErrors({}) }}
                  className={`flex-1 py-2 px-4 rounded-md transition font-medium ${authMode === 'signup' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-600'}`}
                >
                  Sign Up
                </button>
              </div>

              {authMode === 'signup' && (
                <>
                  <div className="mb-4">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={authForm.fullName}
                      onChange={e => { setAuthForm({ ...authForm, fullName: e.target.value }); setAuthErrors({ ...authErrors, fullName: '' }) }}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${authErrors.fullName ? 'border-red-500' : 'border-slate-300'}`}
                    />
                    {authErrors.fullName && <p className="text-red-600 text-sm mt-1">{authErrors.fullName}</p>}
                  </div>
                  {userRole !== 'admin' && (
                    <div className="mb-4">
                      <input
                        type="text"
                        placeholder="Business Name (optional)"
                        value={authForm.businessName}
                        onChange={e => setAuthForm({ ...authForm, businessName: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                  )}
                </>
              )}

              <div className="mb-4">
                <input
                  type="email"
                  placeholder="Email"
                  value={authForm.email}
                  onChange={e => { setAuthForm({ ...authForm, email: e.target.value }); setAuthErrors({ ...authErrors, email: '', credentials: '' }) }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${authErrors.email || authErrors.credentials ? 'border-red-500' : 'border-slate-300'}`}
                />
                {authErrors.email && <p className="text-red-600 text-sm mt-1">{authErrors.email}</p>}
                {authErrors.credentials && <p className="text-red-600 text-sm mt-1">{authErrors.credentials}</p>}
              </div>

              <div className="relative mb-4">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={authMode === 'signup' ? 'Password (min 8 chars)' : 'Password'}
                  value={authForm.password}
                  onChange={e => { setAuthForm({ ...authForm, password: e.target.value }); setAuthErrors({ ...authErrors, password: '', credentials: '' }) }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 pr-12 ${authErrors.password || authErrors.credentials ? 'border-red-500' : 'border-slate-300'}`}
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                {authErrors.password && <p className="text-red-600 text-sm mt-1">{authErrors.password}</p>}
              </div>

              {authMode === 'signup' && (
                <div className="mb-6">
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={authForm.passwordConfirm}
                    onChange={e => { setAuthForm({ ...authForm, passwordConfirm: e.target.value }); setAuthErrors({ ...authErrors, passwordConfirm: '' }) }}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${authErrors.passwordConfirm ? 'border-red-500' : 'border-slate-300'}`}
                  />
                  {authErrors.passwordConfirm && <p className="text-red-600 text-sm mt-1">{authErrors.passwordConfirm}</p>}
                </div>
              )}

              <button
                onClick={authMode === 'login' ? handleLogin : handleSignUp}
                className="w-full py-2 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg hover:from-teal-700 hover:to-cyan-700 transition font-semibold"
              >
                {authMode === 'login' ? 'Login' : 'Create Account'}
              </button>

              {authMode === 'login' && (
                <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs font-semibold text-slate-600 mb-3">DEMO CREDENTIALS</p>
                  <div className="space-y-2 text-xs">
                    <div>
                      <p className="font-medium text-slate-900">Restaurant Owner:</p>
                      <p className="text-slate-600">owner@kitchhub.com / owner123</p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Kitchen Operator:</p>
                      <p className="text-slate-600">operator@kitchhub.com / operator123</p>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Admin:</p>
                      <p className="text-slate-600">admin@kitchhub.com / admin123</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Toast - Fixed positioning at top center */}
        {toast && (
          <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full px-4">
            <div className={`rounded-lg shadow-xl p-4 ${
              toast.type === 'success' ? 'bg-emerald-500 text-white' : 
              toast.type === 'error' ? 'bg-red-500 text-white' : 
              'bg-teal-600 text-white'
            }`}>
              <p className="font-semibold mb-1">{toast.message}</p>
              {toast.errors && toast.errors.length > 0 && (
                <ul className="text-sm space-y-1 mt-2">
                  {toast.errors.map((err, i) => <li key={i}>• {err}</li>)}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Logged in layout
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full shadow-sm">
        <div className="p-6 border-b border-slate-200">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">KitchHub</h1>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Home },
            ...(userRole === 'admin' ? [
              { id: 'admin-panel', label: 'Verifications', icon: Shield },
              { id: 'admin-messages', label: 'Support Center', icon: MessageCircle },
              { id: 'admin-contracts', label: 'Contract Oversight', icon: FileText },
              { id: 'admin-transactions', label: 'Platform Transactions', icon: CreditCard },
              { id: 'admin-analytics', label: 'Platform Analytics', icon: BarChart3 },
            ] : userRole === 'owner' ? [
              { id: 'marketplace', label: 'Marketplace', icon: ShoppingCart },
              { id: 'bookings', label: 'My Bookings', icon: Clock },
            ] : []),
            ...(userRole === 'operator' ? [
              { id: 'my-listings', label: 'My Listings', icon: Plus },
              { id: 'operator-bookings', label: 'Booking Requests', icon: Clock },
              { id: 'operator-payouts', label: 'Payouts & Revenue', icon: TrendingUp },
            ] : []),
            ...(userRole !== 'admin' ? [
              { id: 'messages', label: 'Messages', icon: MessageCircle },
              { id: 'contracts', label: 'Contracts', icon: FileText },
              { id: 'payments', label: 'Payments', icon: CreditCard },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            ] : []),
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full text-left px-4 py-3 rounded-lg transition flex items-center gap-3 ${
                currentView === item.id 
                  ? 'bg-teal-100 text-teal-600 font-semibold' 
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2">
          <button onClick={() => setCurrentView('account')} className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-2 text-sm">
            <User className="w-4 h-4" /> Account
          </button>
          <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 text-sm font-semibold">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-6 flex justify-between items-center shadow-sm sticky top-0 z-10">
          <h2 className="text-2xl font-bold text-slate-900 capitalize">
            {currentView === 'my-listings' ? 'My Listings' : 
             currentView === 'operator-bookings' ? 'Booking Requests' : 
             currentView === 'operator-payouts' ? 'Payouts & Revenue' :
             currentView === 'admin-panel' ? 'Verifications' :
             currentView === 'admin-analytics' ? 'Platform Analytics' :
             currentView === 'admin-transactions' ? 'Platform Transactions' :
             currentView === 'admin-contracts' ? 'Contract Oversight' :
             currentView === 'admin-messages' ? 'Support Center' :
             currentView.replace('-', ' ')}
          </h2>
          <div className="w-10 h-10 bg-gradient-to-br from-teal-600 to-cyan-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
            {currentUser?.name.charAt(0).toUpperCase()}
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 overflow-y-auto" style={{ height: 'calc(100vh - 88px)' }}>
          {/* Dashboard */}
          {currentView === 'dashboard' && (
            <div>
              <h3 className="text-2xl font-bold mb-6 text-slate-900">Welcome, {currentUser?.name}</h3>
              
              {userRole === 'owner' && (
                <>
                  <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Available Kitchens</p>
                      <p className="text-3xl font-bold text-teal-600">{filteredKitchens.length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Active Bookings</p>
                      <p className="text-3xl font-bold text-teal-600">{userBookings.filter(b => b.status === 'approved').length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Total Spent</p>
                      <p className="text-3xl font-bold text-emerald-600">{(userBookings.reduce((sum, b) => sum + b.totalPrice, 0) / 1000).toFixed(0)}K EGP</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Pending Payments</p>
                      <p className="text-3xl font-bold text-orange-600">{payments.filter(p => p.status === 'pending' && bookings.find(b => b.id === p.bookingId && b.tenantId === currentUser?.id)).length}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-4">Recent Bookings</h4>
                      <div className="space-y-3">
                        {userBookings.slice(0, 3).map(booking => {
                          const kitchen = kitchens.find(k => k.id === booking.kitchenId)
                          return (
                            <div key={booking.id} className="flex justify-between items-start pb-3 border-b border-slate-200 last:border-b-0">
                              <div>
                                <p className="font-semibold text-slate-900">{kitchen?.name}</p>
                                <p className="text-sm text-slate-600">{booking.selectedServices.join(', ')}</p>
                              </div>
                              <span className={`text-xs font-semibold px-2 py-1 rounded ${booking.status === 'approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                                {booking.status}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-4">Recommended Kitchens</h4>
                      <div className="space-y-3">
                        {filteredKitchens.slice(0, 3).map(kitchen => (
                          <div key={kitchen.id} className="pb-3 border-b border-slate-200 last:border-b-0">
                            <p className="font-semibold text-slate-900">{kitchen.name}</p>
                            <p className="text-sm text-slate-600">{kitchen.location} • {kitchen.price.toLocaleString()} EGP</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {userRole === 'operator' && (
                <>
                  <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">My Kitchens</p>
                      <p className="text-3xl font-bold text-teal-600">{operatorKitchens.length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Occupancy Rate</p>
                      <p className="text-3xl font-bold text-teal-600">{operatorOccupancy}%</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Monthly Revenue</p>
                      <p className="text-3xl font-bold text-emerald-600">{(operatorRevenue / 1000).toFixed(0)}K EGP</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Pending Requests</p>
                      <p className="text-3xl font-bold text-orange-600">{operatorBookings.filter(b => b.status === 'pending').length}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-4">Pending Bookings</h4>
                      <div className="space-y-3">
                        {operatorBookings.filter(b => b.status === 'pending').slice(0, 3).map(booking => {
                          const tenant = users.find(u => u.id === booking.tenantId)
                          return (
                            <div key={booking.id} className="pb-3 border-b border-slate-200 last:border-b-0">
                              <p className="font-semibold text-slate-900">{tenant?.name}</p>
                              <p className="text-sm text-slate-600">{booking.totalPrice.toLocaleString()} EGP • {booking.selectedServices.join(', ')}</p>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-4">My Listings</h4>
                      <div className="space-y-3">
                        {operatorKitchens.slice(0, 3).map(kitchen => (
                          <div key={kitchen.id} className="pb-3 border-b border-slate-200 last:border-b-0">
                            <p className="font-semibold text-slate-900">{kitchen.name}</p>
                            <p className="text-sm text-slate-600">{kitchen.location} • {kitchen.isVerified ? '✓ Verified' : '⏳ Pending'}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {userRole === 'admin' && (
                <>
                  <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Total Users</p>
                      <p className="text-3xl font-bold text-teal-600">{users.length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Total Kitchens</p>
                      <p className="text-3xl font-bold text-teal-600">{kitchens.length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Active Bookings</p>
                      <p className="text-3xl font-bold text-emerald-600">{bookings.filter(b => b.status === 'approved').length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <p className="text-slate-600 text-sm mb-2">Pending Verifications</p>
                      <p className="text-3xl font-bold text-orange-600">{pendingVerificationKitchens.length}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-4">Recent Activity</h4>
                      <div className="space-y-3">
                        <div className="pb-3 border-b border-slate-200">
                          <p className="text-sm font-semibold text-slate-900">New booking created</p>
                          <p className="text-xs text-slate-600">Booking ID {bookings[bookings.length - 1]?.id}</p>
                        </div>
                        <div className="pb-3 border-b border-slate-200">
                          <p className="text-sm font-semibold text-slate-900">Kitchen listed</p>
                          <p className="text-xs text-slate-600">{kitchens[kitchens.length - 1]?.name}</p>
                        </div>
                        <div className="pb-3">
                          <p className="text-sm font-semibold text-slate-900">Payment received</p>
                          <p className="text-xs text-slate-600">{payments.filter(p => p.status === 'paid').length} payments processed</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-4">Platform Stats</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <p className="text-slate-600">Total Revenue</p>
                          <p className="font-bold text-teal-600">{(payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0) / 1000).toFixed(0)}K EGP</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-slate-600">Avg Kitchen Price</p>
                          <p className="font-bold text-teal-600">{Math.round(kitchens.reduce((sum, k) => sum + k.price, 0) / kitchens.length).toLocaleString()} EGP</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-slate-600">Occupancy Rate</p>
                          <p className="font-bold text-teal-600">{Math.round(bookings.filter(b => b.status === 'approved').length / kitchens.length * 100)}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Marketplace */}
          {currentView === 'marketplace' && (
            <div>
              <div className="mb-6 bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4">Filters</h3>
                <div className="grid grid-cols-5 gap-4">
                  <div>
                    <label className="text-sm text-slate-600 block mb-2">Location</label>
                    <select
                      value={marketplaceFilters.location}
                      onChange={e => setMarketplaceFilters({ ...marketplaceFilters, location: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 text-sm"
                    >
                      <option value="">All Locations</option>
                      {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-slate-600 block mb-2">Max Price (EGP)</label>
                    <select
                      value={marketplaceFilters.maxPrice}
                      onChange={e => setMarketplaceFilters({ ...marketplaceFilters, maxPrice: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 text-sm"
                    >
                      <option value={55000}>Any Price</option>
                      <option value={30000}>30,000 EGP</option>
                      <option value={40000}>40,000 EGP</option>
                      <option value={50000}>50,000 EGP</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-slate-600 block mb-2">Min Capacity</label>
                    <select
                      value={marketplaceFilters.minCapacity}
                      onChange={e => setMarketplaceFilters({ ...marketplaceFilters, minCapacity: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 text-sm"
                    >
                      <option value={0}>Any Size</option>
                      <option value={300}>300+ sq ft</option>
                      <option value={500}>500+ sq ft</option>
                      <option value={700}>700+ sq ft</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-slate-600 block mb-2">Cuisine Type</label>
                    <select
                      value={marketplaceFilters.cuisineType}
                      onChange={e => setMarketplaceFilters({ ...marketplaceFilters, cuisineType: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 text-sm"
                    >
                      <option value="">All Types</option>
                      {CUISINE_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-slate-600 block mb-2">Verified Only</label>
                    <button
                      onClick={() => setMarketplaceFilters({ ...marketplaceFilters, verifiedOnly: !marketplaceFilters.verifiedOnly })}
                      className={`w-full px-3 py-2 rounded-lg border-2 transition font-semibold text-sm ${marketplaceFilters.verifiedOnly ? 'border-teal-600 bg-teal-50 text-teal-600' : 'border-slate-300 bg-white text-slate-600'}`}
                    >
                      {marketplaceFilters.verifiedOnly ? '✓ Yes' : 'No'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                {filteredKitchens.map(kitchen => (
                  <div key={kitchen.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition">
                    <div className="h-32 bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center text-4xl font-bold text-teal-600">
                      {kitchen.cuisineType.charAt(0)}
                    </div>
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-900 text-sm">{kitchen.name}</h4>
                        {kitchen.isVerified && <CheckCircle className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <p className="text-xs text-slate-600 mb-1 flex items-center gap-1"><MapPin className="w-3 h-3" />{kitchen.location}</p>
                      <p className="text-xs text-slate-600 mb-3">{kitchen.capacity} sq ft • {kitchen.cuisineType}</p>
                      <p className="font-bold text-teal-600 mb-4">{kitchen.price.toLocaleString()} EGP/month</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedKitchen(kitchen)
                            setShowBookingModal(true)
                          }}
                          className="flex-1 px-3 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition text-sm font-semibold"
                        >
                          Book Now
                        </button>
                        <button className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition text-sm font-semibold">
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* My Bookings (Owner) */}
          {currentView === 'bookings' && (
            <div>
              {userBookings.length === 0 ? (
                <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
                  <ShoppingCart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 text-lg">No bookings yet. Explore our marketplace to find your kitchen.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userBookings.map(booking => {
                    const kitchen = kitchens.find(k => k.id === booking.kitchenId)
                    const operator = users.find(u => u.id === booking.operatorId)
                    return (
                      <div key={booking.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-bold text-slate-900 text-lg">{kitchen?.name}</h4>
                            <p className="text-slate-600 text-sm">Operator: {operator?.name}</p>
                            <p className="text-slate-600 text-sm">{booking.startDate} to {booking.endDate}</p>
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            booking.status === 'approved' ? 'bg-emerald-100 text-emerald-600' :
                            booking.status === 'pending' ? 'bg-orange-100 text-orange-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-slate-600 text-sm mb-2">Services: {booking.selectedServices.join(', ')}</p>
                        <p className="font-bold text-teal-600 text-lg mb-4">{booking.totalPrice.toLocaleString()} EGP</p>
                        {booking.status === 'pending' && (
                          <button onClick={() => handleCancelBooking(booking.id)} className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition text-sm font-semibold">
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* My Listings (Operator) */}
          {currentView === 'my-listings' && (
            <div>
              <button
                onClick={() => {
                  setEditingKitchen(null)
                  setKitchenForm({ name: '', location: '', price: '', capacity: '', cuisineType: '', services: [], amenities: [] })
                  setKitchenErrors({})
                  setShowKitchenModal(true)
                }}
                className="mb-6 px-6 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg hover:from-teal-700 hover:to-cyan-700 transition font-semibold flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add New Kitchen
              </button>

              {operatorKitchens.length === 0 ? (
                <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
                  <ChefHat className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 text-lg">No kitchens listed yet. Create your first listing!</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6">
                  {operatorKitchens.map(kitchen => {
                    const kitchenBookings = operatorBookings.filter(b => b.kitchenId === kitchen.id && b.status === 'approved')
                    return (
                      <div key={kitchen.id} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-lg transition">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-bold text-slate-900 text-lg">{kitchen.name}</h4>
                            <p className="text-slate-600 text-sm flex items-center gap-1"><MapPin className="w-4 h-4" />{kitchen.location}</p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleEditKitchen(kitchen)} className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteKitchen(kitchen.id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-slate-600 text-sm mb-2">{kitchen.capacity} sq ft • {kitchen.cuisineType}</p>
                        <p className="font-bold text-teal-600 mb-3">{kitchen.price.toLocaleString()} EGP/month</p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {kitchen.amenities.slice(0, 2).map(a => <span key={a} className="px-2 py-1 bg-teal-100 text-teal-600 rounded text-xs font-semibold">{a}</span>)}
                          {kitchen.amenities.length > 2 && <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-semibold">+{kitchen.amenities.length - 2}</span>}
                        </div>
                        <div className="flex justify-between items-center">
                          <p className={`text-sm font-semibold ${kitchen.isVerified ? 'text-emerald-600' : 'text-orange-600'}`}>
                            {kitchen.isVerified ? '✓ Verified' : '⏳ Pending Verification'}
                          </p>
                          <p className="text-sm text-slate-600">{kitchenBookings.length} active bookings</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Operator Bookings */}
          {currentView === 'operator-bookings' && (
            <div>
              {operatorBookings.length === 0 ? (
                <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
                  <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 text-lg">No booking requests yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {operatorBookings.map(booking => {
                    const kitchen = kitchens.find(k => k.id === booking.kitchenId)
                    const tenant = users.find(u => u.id === booking.tenantId)
                    return (
                      <div key={booking.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-bold text-slate-900 text-lg">{kitchen?.name}</h4>
                            <p className="text-slate-600 text-sm">Request from: {tenant?.name}</p>
                            <p className="text-slate-600 text-sm">{booking.startDate} to {booking.endDate}</p>
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            booking.status === 'approved' ? 'bg-emerald-100 text-emerald-600' :
                            booking.status === 'pending' ? 'bg-orange-100 text-orange-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-slate-600 text-sm mb-2">Services: {booking.selectedServices.join(', ')}</p>
                        <p className="font-bold text-teal-600 text-lg mb-4">{booking.totalPrice.toLocaleString()} EGP</p>
                        {booking.status === 'pending' && (
                          <div className="flex gap-3">
                            <button onClick={() => handleApproveBooking(booking.id)} className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition text-sm font-semibold flex-1">
                              Approve
                            </button>
                            <button onClick={() => handleRejectBooking(booking.id)} className="px-6 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition text-sm font-semibold flex-1">
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Admin Panel */}
          {currentView === 'admin-panel' && (
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">Pending Kitchen Verifications</h3>
              {pendingVerificationKitchens.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center border border-slate-200 shadow-sm mb-8">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                  <p className="text-slate-600">All kitchens are verified!</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6 mb-8">
                  {pendingVerificationKitchens.map(kitchen => (
                    <div key={kitchen.id} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-lg transition">
                      <h4 className="font-bold text-slate-900 mb-2">{kitchen.name}</h4>
                      <p className="text-slate-600 text-sm mb-1"><MapPin className="w-4 h-4 inline mr-1" />{kitchen.location}</p>
                      <p className="text-slate-600 text-sm mb-3">{kitchen.price.toLocaleString()} EGP/month • {kitchen.capacity} sq ft</p>
                      <div className="flex gap-2">
                        <button onClick={() => handleVerifyKitchen(kitchen.id)} className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-semibold text-sm">
                          Verify
                        </button>
                        <button onClick={() => handleRejectKitchen(kitchen.id)} className="flex-1 px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition font-semibold text-sm">
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <h3 className="text-xl font-bold text-slate-900 mb-6">All Users</h3>
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Name</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Email</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Role</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Business</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id} className="border-b border-slate-200 hover:bg-slate-50">
                        <td className="px-6 py-3 text-sm text-slate-900 font-medium">{user.name}</td>
                        <td className="px-6 py-3 text-sm text-slate-600">{user.email}</td>
                        <td className="px-6 py-3 text-sm"><span className="px-3 py-1 bg-teal-100 text-teal-600 rounded-full text-xs font-semibold capitalize">{user.role}</span></td>
                        <td className="px-6 py-3 text-sm text-slate-600">{user.businessName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Admin Analytics */}
          {currentView === 'admin-analytics' && (
            <div>
              <div className="grid grid-cols-5 gap-4 mb-8">
                <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-6 shadow-sm border border-teal-200">
                  <p className="text-slate-600 text-sm mb-1">Total Platform Revenue</p>
                  <p className="text-3xl font-bold text-teal-600">{(payments.reduce((sum, p) => sum + (p.status === 'paid' ? p.amount : 0), 0) * 0.15).toLocaleString()} EGP</p>
                  <p className="text-xs text-slate-600 mt-2">Commission: 15%</p>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-6 shadow-sm border border-emerald-200">
                  <p className="text-slate-600 text-sm mb-1">Total Bookings</p>
                  <p className="text-3xl font-bold text-emerald-600">{bookings.length}</p>
                  <p className="text-xs text-slate-600 mt-2">{bookings.filter(b => b.status === 'approved').length} approved</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 shadow-sm border border-blue-200">
                  <p className="text-slate-600 text-sm mb-1">Active Kitchens</p>
                  <p className="text-3xl font-bold text-blue-600">{kitchens.length}</p>
                  <p className="text-xs text-slate-600 mt-2">{kitchens.filter(k => k.isVerified).length} verified</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 shadow-sm border border-purple-200">
                  <p className="text-slate-600 text-sm mb-1">Platform Users</p>
                  <p className="text-3xl font-bold text-purple-600">{users.length}</p>
                  <p className="text-xs text-slate-600 mt-2">{users.filter(u => u.role !== 'admin').length} businesses</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 shadow-sm border border-orange-200">
                  <p className="text-slate-600 text-sm mb-1">Pending Verification</p>
                  <p className="text-3xl font-bold text-orange-600">{kitchens.filter(k => !k.isVerified).length}</p>
                  <p className="text-xs text-slate-600 mt-2">Kitchens</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-4">Revenue by City</h4>
                  <div className="space-y-3">
                    {['Cairo Downtown', 'New Cairo', 'Maadi', 'Nasr City', 'Sheikh Zayed', 'Alexandria', 'Heliopolis'].map(city => {
                      const cityKitchens = kitchens.filter(k => k.location === city)
                      const cityBookings = bookings.filter(b => cityKitchens.find(k => k.id === b.kitchenId))
                      const cityRevenue = cityBookings.reduce((sum, b) => sum + (b.totalPrice * 0.15), 0)
                      return (
                        <div key={city} className="flex justify-between items-center">
                          <p className="text-slate-700 text-sm">{city}</p>
                          <p className="font-semibold text-teal-600">{cityRevenue.toLocaleString()} EGP</p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-4">Most Active Kitchens</h4>
                  <div className="space-y-3">
                    {kitchens.slice(0, 5).map(kitchen => {
                      const kitchenBookings = bookings.filter(b => b.kitchenId === kitchen.id).length
                      return (
                        <div key={kitchen.id} className="flex justify-between items-center">
                          <p className="text-slate-700 text-sm">{kitchen.name}</p>
                          <span className="px-3 py-1 bg-teal-100 text-teal-600 rounded-full text-xs font-semibold">{kitchenBookings} bookings</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Admin Transactions */}
          {currentView === 'admin-transactions' && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Platform Transactions</h3>
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Transaction ID</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Contract ID</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Restaurant Owner</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Kitchen Operator</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Kitchen</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Total Amount</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Commission</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Net Payout</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Status</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {platformTransactions.map(txn => {
                      const owner = users.find(u => u.id === txn.ownerId)
                      const operator = users.find(u => u.id === txn.operatorId)
                      const kitchen = kitchens.find(k => k.id === txn.kitchenId)
                      return (
                        <tr key={txn.id} className="border-b border-slate-200 hover:bg-slate-50">
                          <td className="px-6 py-3 text-sm font-medium text-slate-900">{txn.transactionId}</td>
                          <td className="px-6 py-3 text-sm text-slate-600">{txn.contractId}</td>
                          <td className="px-6 py-3 text-sm text-slate-600">{owner?.name}</td>
                          <td className="px-6 py-3 text-sm text-slate-600">{operator?.name}</td>
                          <td className="px-6 py-3 text-sm text-slate-600">{kitchen?.name}</td>
                          <td className="px-6 py-3 text-sm font-semibold text-slate-900">{txn.totalAmount.toLocaleString()} EGP</td>
                          <td className="px-6 py-3 text-sm text-slate-600">-{txn.commission.toLocaleString()} EGP</td>
                          <td className="px-6 py-3 text-sm font-semibold text-emerald-600">{txn.netPayout.toLocaleString()} EGP</td>
                          <td className="px-6 py-3 text-sm">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              txn.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
                              txn.status === 'processed' ? 'bg-blue-100 text-blue-600' :
                              'bg-orange-100 text-orange-600'
                            }`}>
                              {txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-sm">
                            <button
                              onClick={() => {
                                showToast(`Transaction ${txn.transactionId}: ${txn.totalAmount.toLocaleString()} EGP from ${owner?.name} to ${operator?.businessName || operator?.name}. Invoice: ${txn.invoiceId}, Contract: ${txn.contractId}`, 'info')
                              }}
                              className="px-3 py-1 bg-slate-100 text-slate-600 rounded text-xs hover:bg-slate-200 transition font-semibold"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Admin Contracts */}
          {currentView === 'admin-contracts' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-4">Active Contracts</h3>
                  <div className="space-y-3">
                    {contracts.filter(c => !flaggedContracts.some(f => f.id === c.id)).map(contract => {
                      const booking = bookings.find(b => b.id === contract.bookingId)
                      const kitchen = kitchens.find(k => k.id === booking?.kitchenId)
                      const owner = users.find(u => u.id === booking?.tenantId)
                      const operator = users.find(u => u.id === booking?.operatorId)
                      return (
                        <div key={contract.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-bold text-slate-900 text-sm">{contract.contractId}</h4>
                              <p className="text-xs text-slate-600 mt-1">{owner?.name} × {operator?.name}</p>
                              <p className="text-xs text-slate-600">{kitchen?.name}</p>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${contract.status === 'active' ? 'bg-emerald-100 text-emerald-600' : contract.status === 'awaiting_signatures' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                              {contract.status === 'awaiting_signatures' ? 'Awaiting' : contract.status}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setViewingContract(contract)
                                setShowContractModal(true)
                              }}
                              className="px-3 py-1 text-xs bg-teal-100 text-teal-600 rounded hover:bg-teal-200 transition font-semibold"
                            >
                              View
                            </button>
                            <button
                              onClick={() => {
                                setFlaggedContracts([...flaggedContracts, { ...contract, flaggedStatus: 'open' }])
                                showToast(`Contract ${contract.contractId} flagged for review`, 'info')
                              }}
                              className="px-3 py-1 text-xs bg-orange-100 text-orange-600 rounded hover:bg-orange-200 transition font-semibold"
                            >
                              Flag
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-4">Flagged Issues ({flaggedContracts.length})</h3>
                  <div className="space-y-3">
                    {flaggedContracts.length === 0 ? (
                      <div className="bg-slate-50 rounded-lg p-4 text-center text-slate-600 text-sm">
                        No flagged contracts
                      </div>
                    ) : (
                      flaggedContracts.map(contract => {
                        const booking = bookings.find(b => b.id === contract.bookingId)
                        const kitchen = kitchens.find(k => k.id === booking?.kitchenId)
                        return (
                          <div key={contract.id} className="bg-red-50 rounded-lg p-4 border border-red-200">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-slate-900 text-sm">{contract.contractId}</h4>
                              <span className="px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-600">
                                {contract.flaggedStatus === 'open' ? 'Open' : 'Resolved'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mb-2">{kitchen?.name}</p>
                            <button
                              onClick={() => {
                                setFlaggedContracts(flaggedContracts.filter(c => c.id !== contract.id))
                                showToast(`Issue resolved for ${contract.contractId}`, 'success')
                              }}
                              className="w-full px-3 py-1 text-xs bg-emerald-100 text-emerald-600 rounded hover:bg-emerald-200 transition font-semibold"
                            >
                              Resolve Issue
                            </button>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Contract View Modal */}
          {showContractModal && viewingContract && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4 shadow-xl max-h-96 overflow-y-auto">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-2xl font-bold text-slate-900">Contract Details</h3>
                  <button onClick={() => setShowContractModal(false)} className="text-slate-500 hover:text-slate-900">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Contract ID</p>
                    <p className="font-semibold text-slate-900">{viewingContract.contractId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Booking ID</p>
                    <p className="font-semibold text-slate-900">#{viewingContract.bookingId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Invoice ID</p>
                    <p className="font-semibold text-slate-900">{viewingContract.invoiceId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Transaction ID</p>
                    <p className="font-semibold text-slate-900">{viewingContract.transactionId}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6 bg-slate-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Restaurant Owner</p>
                    <p className="font-semibold text-slate-900">{users.find(u => u.id === viewingContract.ownerId)?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Kitchen Operator</p>
                    <p className="font-semibold text-slate-900">{users.find(u => u.id === viewingContract.operatorId)?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Kitchen</p>
                    <p className="font-semibold text-slate-900">{kitchens.find(k => k.id === viewingContract.kitchenId)?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Monthly Rent</p>
                    <p className="font-semibold text-slate-900">{viewingContract.monthlyRent.toLocaleString()} EGP</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Period</p>
                    <p className="font-semibold text-slate-900">{viewingContract.startDate} to {viewingContract.endDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Status</p>
                    <p className={`font-semibold ${viewingContract.status === 'active' ? 'text-emerald-600' : 'text-orange-600'}`}>{viewingContract.status}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg mb-6">
                  <p className="text-sm font-semibold text-slate-900 mb-3">Signatures & Status</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Owner Signed:</span>
                      <span className={`font-semibold ${viewingContract.ownerSigned ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {viewingContract.ownerSigned ? '✓ Yes' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Operator Signed:</span>
                      <span className={`font-semibold ${viewingContract.operatorSigned ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {viewingContract.operatorSigned ? '✓ Yes' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Signed File Uploaded:</span>
                      <span className={`font-semibold ${viewingContract.uploadedContractFile ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {viewingContract.uploadedContractFile ? '✓ Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowContractModal(false)}
                    className="flex-1 px-4 py-2 bg-slate-200 text-slate-900 rounded-lg hover:bg-slate-300 transition font-semibold"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setFlaggedContracts([...flaggedContracts, { ...viewingContract, flaggedStatus: 'open' }])
                      setShowContractModal(false)
                      showToast(`Contract ${viewingContract.contractId} flagged`, 'info')
                    }}
                    className="flex-1 px-4 py-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200 transition font-semibold"
                  >
                    Flag This Contract
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Admin Messages / Support Center */}
          {currentView === 'admin-messages' && (
            <div className="flex gap-6 h-96">
              <div className="w-72 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="p-4 border-b border-slate-200 bg-slate-50">
                  <h3 className="font-bold text-slate-900 text-sm">Support Tickets</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {adminConversations.map(userId => {
                    const user = users.find(u => u.id === userId)
                    const lastMessage = messages.filter(m => (m.senderId === userId && m.receiverId === 1) || (m.senderId === 1 && m.receiverId === userId)).pop()
                    return (
                      <button
                        key={userId}
                        onClick={() => setSelectedChat(userId)}
                        className={`w-full text-left px-4 py-3 border-b border-slate-200 hover:bg-slate-50 transition ${selectedChat === userId ? 'bg-teal-50' : ''}`}
                      >
                        <p className="font-semibold text-slate-900 text-sm">{user?.name}</p>
                        <p className="text-xs text-slate-600 truncate">{lastMessage?.text || 'No messages'}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {selectedChat && selectedChat !== 1 ? (
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
                  <div className="border-b border-slate-200 px-6 py-4 bg-slate-50">
                    <p className="font-bold text-slate-900">{users.find(u => u.id === selectedChat)?.name}</p>
                    <p className="text-xs text-slate-600">{users.find(u => u.id === selectedChat)?.role}</p>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-3">
                    {messages.filter(m => (m.senderId === currentUser?.id && m.receiverId === selectedChat) || (m.senderId === selectedChat && m.receiverId === currentUser?.id)).map(msg => (
                      <div key={msg.id} className={`flex ${msg.senderId === currentUser?.id ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-4 py-2 rounded-xl max-w-xs ${msg.senderId === currentUser?.id ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-slate-200 p-4 flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a response..."
                      value={messageInput}
                      onChange={e => setMessageInput(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 text-sm"
                    />
                    <button onClick={handleSendMessage} className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-slate-600">
                  Select a support ticket to respond
                </div>
              )}
            </div>
          )}

          {/* Operator Payouts & Revenue */}
          {currentView === 'operator-payouts' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-6 shadow-sm border border-emerald-200">
                  <p className="text-slate-600 text-sm mb-1">Total Revenue</p>
                  <p className="text-3xl font-bold text-emerald-600">
                    {payouts.filter(p => p.operatorId === currentUser?.id && p.status === 'paid').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} EGP
                  </p>
                  <p className="text-xs text-slate-600 mt-2">From completed bookings</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 shadow-sm border border-blue-200">
                  <p className="text-slate-600 text-sm mb-1">Pending Payouts</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {payouts.filter(p => p.operatorId === currentUser?.id && p.status === 'pending').reduce((sum, p) => sum + p.amount, 0).toLocaleString()} EGP
                  </p>
                  <p className="text-xs text-slate-600 mt-2">To be processed</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 shadow-sm border border-purple-200">
                  <p className="text-slate-600 text-sm mb-1">Paid Out</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {payouts.filter(p => p.operatorId === currentUser?.id && p.status === 'paid').length} payouts
                  </p>
                  <p className="text-xs text-slate-600 mt-2">Successfully transferred</p>
                </div>
              </div>

              {payouts.filter(p => p.operatorId === currentUser?.id).length === 0 ? (
                <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
                  <TrendingUp className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 text-lg">No payouts yet</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Payout ID</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Transaction ID</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Amount</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Date</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Status</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payouts.filter(p => p.operatorId === currentUser?.id).map(payout => {
                        return (
                          <tr key={payout.id} className="border-b border-slate-200 hover:bg-slate-50">
                            <td className="px-6 py-3 text-sm font-medium text-slate-900">{payout.payoutId}</td>
                            <td className="px-6 py-3 text-sm text-slate-600">{payout.transactionId}</td>
                            <td className="px-6 py-3 text-sm font-semibold text-slate-900">{payout.amount.toLocaleString()} EGP</td>
                            <td className="px-6 py-3 text-sm text-slate-600">{payout.date}</td>
                            <td className="px-6 py-3 text-sm">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                payout.status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'
                              }`}>
                                {payout.status === 'paid' ? 'Paid' : 'Pending'}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-sm">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    showToast(`${payout.payoutId} for ${payout.amount.toLocaleString()} EGP (${payout.status})`, 'info')
                                  }}
                                  className="px-3 py-1 bg-slate-100 text-slate-600 rounded text-xs hover:bg-slate-200 transition"
                                >
                                  Details
                                </button>
                                {payout.status === 'pending' && (
                                  <button
                                    onClick={() => {
                                      const updatedPayouts = payouts.map(p =>
                                        p.id === payout.id ? { ...p, status: 'paid' } : p
                                      )
                                      setPayouts(updatedPayouts)
                                      showToast(`${payout.payoutId} marked as received`, 'success')
                                    }}
                                    className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded text-xs hover:bg-emerald-200 transition font-semibold"
                                  >
                                    Mark Received
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Messages */}
          {currentView === 'messages' && userRole !== 'admin' && (
            <div className="flex gap-6 h-96">
              <div className="w-72 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="p-4 border-b border-slate-200">
                  <h3 className="font-bold text-slate-900">Conversations</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {userConversations.length === 0 ? (
                    <div className="p-4 text-center text-slate-600 text-sm">No conversations yet</div>
                  ) : (
                    userConversations.map(userId => {
                      const user = users.find(u => u.id === userId)
                      const lastMessage = messages.filter(m => (m.senderId === currentUser?.id && m.receiverId === userId) || (m.senderId === userId && m.receiverId === currentUser?.id)).pop()
                      return (
                        <button
                          key={userId}
                          onClick={() => setSelectedChat(userId)}
                          className={`w-full text-left px-4 py-3 border-b border-slate-200 hover:bg-slate-50 transition ${selectedChat === userId ? 'bg-teal-50' : ''}`}
                        >
                          <p className="font-semibold text-slate-900 text-sm">{user?.name}</p>
                          <p className="text-xs text-slate-600 truncate">{lastMessage?.text || 'No messages'}</p>
                        </button>
                      )
                    })
                  )}
                </div>
              </div>

              {selectedChat ? (
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
                  <div className="border-b border-slate-200 px-6 py-4">
                    <p className="font-bold text-slate-900">{users.find(u => u.id === selectedChat)?.name}</p>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-3">
                    {messages.filter(m => (m.senderId === currentUser?.id && m.receiverId === selectedChat) || (m.senderId === selectedChat && m.receiverId === currentUser?.id)).map(msg => (
                      <div key={msg.id} className={`flex ${msg.senderId === currentUser?.id ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-4 py-2 rounded-xl max-w-xs ${msg.senderId === currentUser?.id ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-slate-200 p-4 flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={messageInput}
                      onChange={e => setMessageInput(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    <button onClick={handleSendMessage} className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-slate-600">
                  <p>Select a conversation to start messaging</p>
                </div>
              )}
            </div>
          )}

          {/* Contracts */}
          {currentView === 'contracts' && (
            <div>
              {contracts.length === 0 ? (
                <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
                  <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 text-lg">No contracts yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {contracts.map(contract => {
                    const booking = bookings.find(b => b.id === contract.bookingId)
                    const kitchen = kitchens.find(k => k.id === booking?.kitchenId)
                    const owner = users.find(u => u.id === contract.ownerId)
                    const operator = users.find(u => u.id === contract.operatorId)
                    const isOwner = currentUser?.id === contract.ownerId
                    const isOperator = currentUser?.id === contract.operatorId
                    return (
                      <div key={contract.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-bold text-slate-900 text-lg">Contract #{contract.id.toString().padStart(3, '0')}</h4>
                            <p className="text-slate-600 text-sm mt-1">{kitchen?.name}</p>
                            <p className="text-slate-600 text-sm">{owner?.name} × {operator?.name}</p>
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            contract.status === 'active' ? 'bg-emerald-100 text-emerald-600' :
                            contract.status === 'signed' ? 'bg-blue-100 text-blue-600' :
                            'bg-orange-100 text-orange-600'
                          }`}>
                            {contract.status === 'awaiting_signatures' ? 'Awaiting Signatures' :
                             contract.status === 'signed' ? 'Signed' :
                             contract.status === 'active' ? 'Active' : 'Pending'}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-4 mb-4 text-sm bg-slate-50 p-4 rounded-lg">
                          <div>
                            <p className="text-slate-600">Period</p>
                            <p className="font-semibold text-slate-900">{contract.startDate} to {contract.endDate}</p>
                          </div>
                          <div>
                            <p className="text-slate-600">Monthly Rent</p>
                            <p className="font-semibold text-slate-900">{contract.monthlyRent.toLocaleString()} EGP</p>
                          </div>
                          <div>
                            <p className="text-slate-600">Owner Signature</p>
                            <p className={`font-semibold ${contract.ownerSigned ? 'text-emerald-600' : 'text-slate-500'}`}>
                              {contract.ownerSigned ? '✓ Signed' : 'Pending'}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-600">Operator Signature</p>
                            <p className={`font-semibold ${contract.operatorSigned ? 'text-emerald-600' : 'text-slate-500'}`}>
                              {contract.operatorSigned ? '✓ Signed' : 'Pending'}
                            </p>
                          </div>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 mb-4">
                          <p className="font-semibold mb-2">Rental Agreement</p>
                          <p>This contract is between {operator?.businessName} and {owner?.name} for the use of {kitchen?.name}. Monthly rent: {contract.monthlyRent.toLocaleString()} EGP. Lease term: {contract.startDate} to {contract.endDate}. Services included: {booking?.selectedServices.join(', ')}. Both parties must sign for the contract to become active.</p>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <button className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition text-sm font-semibold">
                            View Contract
                          </button>
                          {contract.uploadedContractFile && (
                            <span className="px-4 py-2 bg-emerald-100 text-emerald-600 rounded-lg text-sm font-semibold">
                              ✓ Signed file uploaded
                            </span>
                          )}
                          {!contract.uploadedContractFile && (isOwner || isOperator) && (
                            <button
                              onClick={() => {
                                const updatedContracts = contracts.map(c => 
                                  c.id === contract.id ? { ...c, uploadedContractFile: true } : c
                                )
                                setContracts(updatedContracts)
                                showToast('Contract file uploaded successfully', 'success')
                              }}
                              className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition text-sm font-semibold"
                            >
                              Upload Signed Contract
                            </button>
                          )}
                          {contract.status === 'awaiting_signatures' && isOwner && !contract.ownerSigned && (
                            <button
                              onClick={() => {
                                const updatedContracts = contracts.map(c => {
                                  if (c.id === contract.id) {
                                    const allSigned = c.operatorSigned // owner just signed
                                    return {
                                      ...c,
                                      ownerSigned: true,
                                      status: allSigned ? 'active' : 'awaiting_signatures'
                                    }
                                  }
                                  return c
                                })
                                setContracts(updatedContracts)
                                if (contract.operatorSigned) {
                                  showToast('Contract fully signed and now active', 'success')
                                } else {
                                  showToast('Contract signed by owner. Awaiting operator signature.', 'success')
                                }
                              }}
                              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition text-sm font-semibold"
                            >
                              Sign Contract
                            </button>
                          )}
                          {contract.status === 'awaiting_signatures' && isOperator && !contract.operatorSigned && (
                            <button
                              onClick={() => {
                                const updatedContracts = contracts.map(c => {
                                  if (c.id === contract.id) {
                                    const allSigned = c.ownerSigned // operator just signed
                                    return {
                                      ...c,
                                      operatorSigned: true,
                                      status: allSigned ? 'active' : 'awaiting_signatures'
                                    }
                                  }
                                  return c
                                })
                                setContracts(updatedContracts)
                                if (contract.ownerSigned) {
                                  showToast('Contract fully signed and now active', 'success')
                                } else {
                                  showToast('Contract signed by operator. Awaiting owner signature.', 'success')
                                }
                              }}
                              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition text-sm font-semibold"
                            >
                              Sign Contract
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Payments */}
          {currentView === 'payments' && (
            <div>
              {payments.length === 0 ? (
                <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm">
                  <CreditCard className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 text-lg">No invoices yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {payments.map(payment => {
                    const booking = bookings.find(b => b.id === payment.bookingId)
                    const kitchen = kitchens.find(k => k.id === payment.kitchenId)
                    return (
                      <div key={payment.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-bold text-slate-900 text-lg">{kitchen?.name}</h4>
                            <p className="text-slate-600 text-sm">Invoice: {payment.invoiceNumber} • Due: {payment.dueDate}</p>
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            payment.status === 'paid' ? 'bg-emerald-100 text-emerald-600' :
                            payment.status === 'overdue' ? 'bg-red-100 text-red-600' :
                            'bg-orange-100 text-orange-600'
                          }`}>
                            {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                          </span>
                        </div>
                        <p className="font-bold text-teal-600 text-2xl mb-4">{payment.amount.toLocaleString()} EGP</p>
                        {payment.status === 'pending' && (
                          <button
                            onClick={() => handlePayNow(payment.id)}
                            disabled={loadingPaymentId === payment.id}
                            className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-semibold disabled:opacity-50"
                          >
                            {loadingPaymentId === payment.id ? 'Processing...' : 'Pay Now'}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Analytics */}
          {currentView === 'analytics' && (
            <div>
              {userRole === 'owner' && (
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <h4 className="font-bold text-slate-900 mb-4">Spending Overview</h4>
                    <div className="space-y-3">
                      {userBookings.map(booking => {
                        const kitchen = kitchens.find(k => k.id === booking.kitchenId)
                        return (
                          <div key={booking.id} className="flex justify-between items-center pb-3 border-b border-slate-200 last:border-b-0">
                            <p className="text-slate-700">{kitchen?.name}</p>
                            <p className="font-semibold text-teal-600">{booking.totalPrice.toLocaleString()} EGP</p>
                          </div>
                        )
                      })}
                      <div className="pt-3 border-t-2 border-slate-300 flex justify-between items-center">
                        <p className="font-bold text-slate-900">Total</p>
                        <p className="font-bold text-lg text-teal-600">{userBookings.reduce((sum, b) => sum + b.totalPrice, 0).toLocaleString()} EGP</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <h4 className="font-bold text-slate-900 mb-4">Booking Summary</h4>
                    <div className="space-y-2">
                      <p className="flex justify-between"><span className="text-slate-600">Total Bookings:</span> <span className="font-semibold text-slate-900">{userBookings.length}</span></p>
                      <p className="flex justify-between"><span className="text-slate-600">Active:</span> <span className="font-semibold text-emerald-600">{userBookings.filter(b => b.status === 'approved').length}</span></p>
                      <p className="flex justify-between"><span className="text-slate-600">Pending:</span> <span className="font-semibold text-orange-600">{userBookings.filter(b => b.status === 'pending').length}</span></p>
                      <p className="flex justify-between"><span className="text-slate-600">Rejected:</span> <span className="font-semibold text-red-600">{userBookings.filter(b => b.status === 'rejected').length}</span></p>
                      <div className="pt-2 border-t border-slate-300 mt-3">
                        <p className="flex justify-between text-slate-600"><span>Avg Booking Value:</span> <span className="font-semibold text-teal-600">{userBookings.length > 0 ? (userBookings.reduce((sum, b) => sum + b.totalPrice, 0) / userBookings.length).toLocaleString() : 0} EGP</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {userRole === 'operator' && (
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <h4 className="font-bold text-slate-900 mb-4">Revenue by Kitchen</h4>
                    <div className="space-y-3">
                      {operatorKitchens.map(kitchen => {
                        const kitchenBookings = operatorBookings.filter(b => b.kitchenId === kitchen.id && b.status === 'approved')
                        const revenue = kitchenBookings.reduce((sum, b) => sum + b.totalPrice, 0)
                        return (
                          <div key={kitchen.id} className="flex justify-between items-center pb-3 border-b border-slate-200 last:border-b-0">
                            <p className="text-slate-700">{kitchen.name}</p>
                            <p className="font-semibold text-emerald-600">{revenue.toLocaleString()} EGP</p>
                          </div>
                        )
                      })}
                      <div className="pt-3 border-t-2 border-slate-300 flex justify-between items-center">
                        <p className="font-bold text-slate-900">Total Revenue</p>
                        <p className="font-bold text-lg text-emerald-600">{operatorRevenue.toLocaleString()} EGP</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <h4 className="font-bold text-slate-900 mb-4">Occupancy Report</h4>
                    <div className="space-y-2">
                      <p className="flex justify-between"><span className="text-slate-600">Active Kitchens:</span> <span className="font-semibold text-slate-900">{operatorKitchens.length}</span></p>
                      <p className="flex justify-between"><span className="text-slate-600">Active Tenants:</span> <span className="font-semibold text-emerald-600">{operatorBookings.filter(b => b.status === 'approved').length}</span></p>
                      <p className="flex justify-between"><span className="text-slate-600">Pending Requests:</span> <span className="font-semibold text-orange-600">{operatorBookings.filter(b => b.status === 'pending').length}</span></p>
                      <p className="flex justify-between"><span className="text-slate-600">Occupancy Rate:</span> <span className="font-semibold text-teal-600">{operatorOccupancy}%</span></p>
                      <div className="pt-2 border-t border-slate-300 mt-3">
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div className="bg-teal-600 h-2 rounded-full" style={{ width: `${operatorOccupancy}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Account */}
          {currentView === 'account' && (
            <div className="max-w-2xl">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Account Details</h3>
                <div className="space-y-4">
                  <div className="pb-4 border-b border-slate-200">
                    <p className="text-sm text-slate-600 mb-1">Full Name</p>
                    <p className="font-semibold text-slate-900">{currentUser?.name}</p>
                  </div>
                  <div className="pb-4 border-b border-slate-200">
                    <p className="text-sm text-slate-600 mb-1">Email</p>
                    <p className="font-semibold text-slate-900">{currentUser?.email}</p>
                  </div>
                  <div className="pb-4 border-b border-slate-200">
                    <p className="text-sm text-slate-600 mb-1">Role</p>
                    <p className="font-semibold text-slate-900 capitalize">{currentUser?.role}</p>
                  </div>
                  {currentUser?.role !== 'admin' && (
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Business Name</p>
                      <p className="font-semibold text-slate-900">{currentUser?.businessName}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Booking Modal */}
      {showBookingModal && selectedKitchen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-slate-900">Book {selectedKitchen.name}</h3>
              <button onClick={() => { setShowBookingModal(false); setSelectedKitchen(null) }} className="text-slate-500 hover:text-slate-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-sm text-slate-600 mb-3 font-semibold">Select Services:</p>
              {selectedKitchen.availableServices.map(service => (
                <label key={service} className="flex items-center mb-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bookingServices.includes(service)}
                    onChange={e => {
                      if (e.target.checked) {
                        setBookingServices([...bookingServices, service])
                      } else {
                        setBookingServices(bookingServices.filter(s => s !== service))
                      }
                    }}
                    className="w-4 h-4 rounded border-slate-300 text-teal-600"
                  />
                  <span className="ml-3 text-slate-700 font-medium">{service} <span className="text-slate-600 text-sm">(+{SERVICE_COSTS[service].toLocaleString()} EGP)</span></span>
                </label>
              ))}
            </div>

            <div className="bg-slate-100 rounded-lg p-4 mb-6">
              <p className="text-sm text-slate-600 mb-2">Total Price:</p>
              <p className="text-3xl font-bold text-teal-600">{(selectedKitchen.price + bookingServices.reduce((sum, service) => sum + (SERVICE_COSTS[service] || 0), 0)).toLocaleString()} EGP</p>
            </div>

            <button
              onClick={handleBookNow}
              className="w-full py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg hover:from-teal-700 hover:to-cyan-700 transition font-semibold"
            >
              Confirm Booking
            </button>
          </div>
        </div>
      )}

      {/* Kitchen Modal */}
      {showKitchenModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-slate-900">{editingKitchen ? 'Edit Kitchen' : 'Add New Kitchen'}</h3>
              <button onClick={() => { setShowKitchenModal(false); setEditingKitchen(null); setKitchenErrors({}) }} className="text-slate-500 hover:text-slate-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Kitchen Name"
                  value={kitchenForm.name}
                  onChange={e => { setKitchenForm({ ...kitchenForm, name: e.target.value }); setKitchenErrors({ ...kitchenErrors, name: '' }) }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${kitchenErrors.name ? 'border-red-500' : 'border-slate-300'}`}
                />
                {kitchenErrors.name && <p className="text-red-600 text-sm mt-1">{kitchenErrors.name}</p>}
              </div>

              <div>
                <select
                  value={kitchenForm.location}
                  onChange={e => { setKitchenForm({ ...kitchenForm, location: e.target.value }); setKitchenErrors({ ...kitchenErrors, location: '' }) }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${kitchenErrors.location ? 'border-red-500' : 'border-slate-300'}`}
                >
                  <option value="">Select Location</option>
                  {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                </select>
                {kitchenErrors.location && <p className="text-red-600 text-sm mt-1">{kitchenErrors.location}</p>}
              </div>

              <div>
                <input
                  type="number"
                  placeholder="Price (EGP/month)"
                  value={kitchenForm.price}
                  onChange={e => { setKitchenForm({ ...kitchenForm, price: e.target.value }); setKitchenErrors({ ...kitchenErrors, price: '' }) }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${kitchenErrors.price ? 'border-red-500' : 'border-slate-300'}`}
                />
                {kitchenErrors.price && <p className="text-red-600 text-sm mt-1">{kitchenErrors.price}</p>}
              </div>

              <div>
                <input
                  type="number"
                  placeholder="Capacity (sq ft)"
                  value={kitchenForm.capacity}
                  onChange={e => { setKitchenForm({ ...kitchenForm, capacity: e.target.value }); setKitchenErrors({ ...kitchenErrors, capacity: '' }) }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${kitchenErrors.capacity ? 'border-red-500' : 'border-slate-300'}`}
                />
                {kitchenErrors.capacity && <p className="text-red-600 text-sm mt-1">{kitchenErrors.capacity}</p>}
              </div>

              <div>
                <select
                  value={kitchenForm.cuisineType}
                  onChange={e => { setKitchenForm({ ...kitchenForm, cuisineType: e.target.value }); setKitchenErrors({ ...kitchenErrors, cuisineType: '' }) }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 ${kitchenErrors.cuisineType ? 'border-red-500' : 'border-slate-300'}`}
                >
                  <option value="">Select Cuisine Type</option>
                  {CUISINE_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {kitchenErrors.cuisineType && <p className="text-red-600 text-sm mt-1">{kitchenErrors.cuisineType}</p>}
              </div>

              <div>
                <p className="text-sm text-slate-600 mb-2 font-semibold">Available Services</p>
                {Object.keys(SERVICE_COSTS).map(service => (
                  <label key={service} className="flex items-center mb-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kitchenForm.services.includes(service)}
                      onChange={e => {
                        if (e.target.checked) {
                          setKitchenForm({ ...kitchenForm, services: [...kitchenForm.services, service] })
                        } else {
                          setKitchenForm({ ...kitchenForm, services: kitchenForm.services.filter(s => s !== service) })
                        }
                      }}
                      className="w-4 h-4 rounded border-slate-300 text-teal-600"
                    />
                    <span className="ml-2 text-sm text-slate-700">{service}</span>
                  </label>
                ))}
              </div>

              <div>
                <p className="text-sm text-slate-600 mb-2 font-semibold">Amenities</p>
                {AMENITIES_OPTIONS.map(amenity => (
                  <label key={amenity} className="flex items-center mb-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kitchenForm.amenities.includes(amenity)}
                      onChange={e => {
                        if (e.target.checked) {
                          setKitchenForm({ ...kitchenForm, amenities: [...kitchenForm.amenities, amenity] })
                        } else {
                          setKitchenForm({ ...kitchenForm, amenities: kitchenForm.amenities.filter(a => a !== amenity) })
                        }
                      }}
                      className="w-4 h-4 rounded border-slate-300 text-teal-600"
                    />
                    <span className="ml-2 text-sm text-slate-700">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveKitchen}
              className="w-full mt-6 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg hover:from-teal-700 hover:to-cyan-700 transition font-semibold"
            >
              {editingKitchen ? 'Update Kitchen' : 'Add Kitchen'}
            </button>
          </div>
        </div>
      )}

      {/* Toast - Fixed positioning at top center */}
      {toast && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full px-4">
          <div className={`rounded-lg shadow-xl p-4 ${
            toast.type === 'success' ? 'bg-emerald-500 text-white' : 
            toast.type === 'error' ? 'bg-red-500 text-white' : 
            'bg-teal-600 text-white'
          }`}>
            <p className="font-semibold mb-1">{toast.message}</p>
            {toast.errors && toast.errors.length > 0 && (
              <ul className="text-sm space-y-1 mt-2">
                {toast.errors.map((err, i) => <li key={i}>• {err}</li>)}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
