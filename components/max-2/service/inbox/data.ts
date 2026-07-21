/**
 * Service Conversations — mock data mirroring the REAL backend shapes:
 *  - customer conversation list: GET /api/conversations?customerId&department=service
 *  - call reports: the return shape of normalizeCallReport (be-mapper.ts)
 * Phase 2 = swap the data source inside getConversations(); shapes unchanged.
 */

export type Channel = "call" | "sms"

export interface CustomerContext {
  vehicle?: string
  vin?: string
  roNumber?: string
  roStatus?: string
  appointmentAt?: string // ISO
  advisorName?: string
}

export interface InboxCustomer {
  customer_id: string
  name: string
  mobile: string
  lastMessageAt: string // ISO
  lastMessagePreview: string
  channels: Channel[]
  needsAttention: boolean
  unread: number
  context: CustomerContext
}

/** Mirrors the BE conversation doc consumed by CallConversationDrawer's browse list. */
export interface MockConversation {
  conversationId: string
  channel: Channel
  createdAt: string // ISO
  callSid?: string
  durationSec?: number
  smsMessages?: { direction: "in" | "out"; body: string; createdAt: string }[]
  summaryText: string
}

/** Subset of normalizeCallReport's return shape that the thread renders. */
export interface MockCallReport {
  callId: string
  title: string
  createdAt: string
  durationSec: number
  recordingUrl: string | null
  messages: { role: "agent" | "customer"; text: string; atSec: number }[]
  summaryPoints: string[]
  outcome: string
  sentiment: string
  aiQuality: string
  appointment: { date: string; time: string; service: string } | null
}

/** "N days ago at H:MM" anchored in the rooftop timezone (mock-only; CDT -05:00). */
function iso(daysAgo: number, hour: number, minute = 0): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "America/Chicago",
  }).formatToParts(new Date(Date.now() - daysAgo * 86_400_000))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  const hh = String(hour).padStart(2, "0")
  const mm = String(minute).padStart(2, "0")
  return new Date(`${get("year")}-${get("month")}-${get("day")}T${hh}:${mm}:00-05:00`).toISOString()
}

// ---------------------------------------------------------------- customers (8)

export const INBOX_CUSTOMERS: InboxCustomer[] = [
  {
    customer_id: "cust_alicia",
    name: "Alicia Fontaine",
    mobile: "+1 (312) 555-0164",
    lastMessageAt: iso(0, 10, 42),
    lastMessagePreview: "I might be 15 minutes late for my 2pm, is that okay?",
    channels: ["call", "sms"],
    needsAttention: true,
    unread: 2,
    context: { vehicle: "2023 Hyundai Tucson", vin: "KM8JBCA46PU123456", roNumber: "RO-88412", roStatus: "Scheduled", appointmentAt: iso(0, 14, 0), advisorName: "M. Okafor" },
  },
  {
    customer_id: "cust_marcus",
    name: "Marcus Webb",
    mobile: "+1 (312) 555-0117",
    lastMessageAt: iso(0, 9, 5),
    lastMessagePreview: "Call · Booked oil change for Thursday 8:30 AM",
    channels: ["call"],
    needsAttention: false,
    unread: 0,
    context: { vehicle: "2021 Ford F-150", vin: "1FTFW1E85MFA61234", roNumber: "RO-88395", roStatus: "In bay", appointmentAt: iso(0, 8, 30), advisorName: "K. Shah" },
  },
  {
    customer_id: "cust_priya",
    name: "Priya Nair",
    mobile: "+1 (773) 555-0102",
    lastMessageAt: iso(0, 11, 20),
    lastMessagePreview: "Missed appointment — callback requested",
    channels: ["call", "sms"],
    needsAttention: true,
    unread: 1,
    context: { vehicle: "2022 Honda Civic", vin: "2HGFE2F52NH551234", appointmentAt: iso(0, 11, 0), advisorName: "K. Shah" },
  },
  {
    customer_id: "cust_wanda",
    name: "Wanda Liu",
    mobile: "+1 (847) 555-0139",
    lastMessageAt: iso(1, 16, 48),
    lastMessagePreview: "Is the recall part in stock yet?",
    channels: ["sms"],
    needsAttention: false,
    unread: 0,
    context: { vehicle: "2020 Toyota RAV4", vin: "2T3H1RFV8LC712345", roStatus: "Parts on order", advisorName: "L. Diaz" },
  },
  {
    customer_id: "cust_omar",
    name: "Omar Reyes",
    mobile: "+1 (630) 555-0175",
    lastMessageAt: iso(1, 13, 10),
    lastMessagePreview: "Call · Quote requested for front brake pads",
    channels: ["call"],
    needsAttention: false,
    unread: 0,
    context: { vehicle: "2019 Chevy Silverado", vin: "3GCUYDED4KG151234", advisorName: "L. Diaz" },
  },
  {
    customer_id: "cust_sophie",
    name: "Sophie Tran",
    mobile: "+1 (312) 555-0186",
    lastMessageAt: iso(2, 10, 30),
    lastMessagePreview: "Ok thanks, see you then!",
    channels: ["sms"],
    needsAttention: false,
    unread: 0,
    context: { vehicle: "2021 Hyundai Elantra", appointmentAt: iso(0, 16, 0), advisorName: "M. Okafor" },
  },
  {
    customer_id: "cust_hank",
    name: "Hank Sorensen",
    mobile: "+1 (708) 555-0121",
    lastMessageAt: iso(2, 15, 2),
    lastMessagePreview: "Call · Warranty question — escalated to advisor",
    channels: ["call", "sms"],
    needsAttention: false,
    unread: 0,
    context: { vehicle: "2018 Toyota RAV4", vin: "JTMBFREV8JJ741234", roNumber: "RO-88101", roStatus: "Awaiting approval", advisorName: "K. Shah" },
  },
  {
    customer_id: "cust_gerald",
    name: "Gerald Boyd",
    mobile: "+1 (224) 555-0148",
    lastMessageAt: iso(3, 9, 55),
    lastMessagePreview: "Call · Asked about loaner availability",
    channels: ["call"],
    needsAttention: false,
    unread: 0,
    context: {}, // intentionally empty — exercises sidebar empty states
  },
]

// ---------------------------------------------------------------- conversations

export const MOCK_CONVERSATIONS: Record<string, MockConversation[]> = {
  cust_alicia: [
    {
      conversationId: "conv_alicia_1",
      channel: "call",
      createdAt: iso(1, 15, 20),
      callSid: "call_alicia_a",
      durationSec: 154,
      summaryText: "Booked 2:00 PM service appointment for coolant flush",
    },
    {
      conversationId: "conv_alicia_2",
      channel: "sms",
      createdAt: iso(0, 10, 40),
      smsMessages: [
        { direction: "out", body: "Hi Alicia, this is Vini from Apex Auto. Reminding you of your 2:00 PM appointment today for your Tucson coolant flush. Reply YES to confirm.", createdAt: iso(0, 10, 40) },
        { direction: "in", body: "I might be 15 minutes late for my 2pm, is that okay?", createdAt: iso(0, 10, 42) },
      ],
      summaryText: "Appointment reminder — customer may be late",
    },
  ],
  cust_marcus: [
    {
      conversationId: "conv_marcus_1",
      channel: "call",
      createdAt: iso(0, 9, 5),
      callSid: "call_marcus_a",
      durationSec: 138,
      summaryText: "Booked oil change for Thursday 8:30 AM",
    },
  ],
  cust_priya: [
    {
      conversationId: "conv_priya_0",
      channel: "call",
      createdAt: iso(2, 12, 15),
      callSid: "call_priya_a",
      durationSec: 201,
      summaryText: "Booked 11:00 AM brake inspection",
    },
    {
      conversationId: "conv_priya_1",
      channel: "sms",
      createdAt: iso(0, 11, 20),
      smsMessages: [
        { direction: "out", body: "Hi Priya, we missed you at your 11:00 AM appointment today. Would you like to reschedule? Vini can book you in as soon as tomorrow.", createdAt: iso(0, 11, 20) },
      ],
      summaryText: "No-show recovery message sent",
    },
  ],
  cust_wanda: [
    {
      conversationId: "conv_wanda_1",
      channel: "sms",
      createdAt: iso(1, 16, 45),
      smsMessages: [
        { direction: "out", body: "Hi Wanda, update on your RAV4 recall: the replacement part has been ordered. We'll text you as soon as it arrives to schedule installation.", createdAt: iso(1, 16, 45) },
        { direction: "in", body: "Is the recall part in stock yet?", createdAt: iso(1, 16, 48) },
      ],
      summaryText: "Recall part status inquiry",
    },
  ],
  cust_omar: [
    {
      conversationId: "conv_omar_1",
      channel: "call",
      createdAt: iso(1, 13, 10),
      callSid: "call_omar_a",
      durationSec: 187,
      summaryText: "Quote requested for front brake pads — callback scheduled",
    },
  ],
  cust_sophie: [
    {
      conversationId: "conv_sophie_1",
      channel: "sms",
      createdAt: iso(2, 10, 25),
      smsMessages: [
        { direction: "out", body: "Hi Sophie! Confirming your appointment Friday 4:00 PM for your Elantra's 30k-mile service.", createdAt: iso(2, 10, 25) },
        { direction: "in", body: "Ok thanks, see you then!", createdAt: iso(2, 10, 30) },
      ],
      summaryText: "Appointment confirmed by customer",
    },
  ],
  cust_hank: [
    {
      conversationId: "conv_hank_1",
      channel: "call",
      createdAt: iso(2, 15, 2),
      callSid: "call_hank_a",
      durationSec: 243,
      summaryText: "Warranty coverage question — escalated to service advisor",
    },
    {
      conversationId: "conv_hank_2",
      channel: "sms",
      createdAt: iso(2, 15, 30),
      smsMessages: [
        { direction: "out", body: "Hi Hank, following up on your warranty question: your advisor K. Shah will call you back within the hour with coverage details for the RAV4 transmission service.", createdAt: iso(2, 15, 30) },
      ],
      summaryText: "Escalation follow-up sent",
    },
  ],
  cust_gerald: [
    {
      conversationId: "conv_gerald_1",
      channel: "call",
      createdAt: iso(3, 9, 55),
      callSid: "call_gerald_a",
      durationSec: 96,
      summaryText: "Asked about loaner availability for next week",
    },
  ],
}

// ---------------------------------------------------------------- call reports

export const MOCK_CALL_REPORTS: Record<string, MockCallReport> = {
  call_alicia_a: {
    callId: "call_alicia_a",
    title: "Inbound call — appointment booking",
    createdAt: iso(1, 15, 20),
    durationSec: 154,
    recordingUrl: null,
    outcome: "Appointment booked",
    sentiment: "Positive",
    aiQuality: "Good",
    appointment: { date: "today", time: "2:00 PM", service: "Coolant flush" },
    summaryPoints: [
      "Customer requested coolant flush for 2023 Tucson",
      "Offered 3 slots; customer chose 2:00 PM today",
      "Confirmation SMS scheduled",
    ],
    messages: [
      { role: "agent", text: "Thanks for calling Apex Auto Service, this is Vini. How can I help you today?", atSec: 2 },
      { role: "customer", text: "Hi, I need to get a coolant flush on my Tucson.", atSec: 8 },
      { role: "agent", text: "Happy to help with that. I have openings today at 11:30, 2:00, or 4:15 — do any of those work?", atSec: 15 },
      { role: "customer", text: "2 PM works great.", atSec: 24 },
      { role: "agent", text: "You're booked for a coolant flush today at 2:00 PM with advisor Okafor. You'll get a text confirmation shortly. Anything else?", atSec: 30 },
      { role: "customer", text: "No that's all, thanks!", atSec: 41 },
    ],
  },
  call_marcus_a: {
    callId: "call_marcus_a",
    title: "Inbound call — oil change booking",
    createdAt: iso(0, 9, 5),
    durationSec: 138,
    recordingUrl: null,
    outcome: "Appointment booked",
    sentiment: "Neutral",
    aiQuality: "Good",
    appointment: { date: "Thursday", time: "8:30 AM", service: "Oil change" },
    summaryPoints: ["Oil change requested for F-150", "Booked Thursday 8:30 AM with K. Shah"],
    messages: [
      { role: "agent", text: "Apex Auto Service, this is Vini speaking.", atSec: 2 },
      { role: "customer", text: "I'd like to schedule an oil change for my F-150.", atSec: 7 },
      { role: "agent", text: "Sure — earliest I have is Thursday 8:30 AM. Shall I book it?", atSec: 14 },
      { role: "customer", text: "Yes, that's fine.", atSec: 20 },
      { role: "agent", text: "Done! Thursday 8:30 AM oil change, advisor Shah. See you then.", atSec: 25 },
    ],
  },
  call_priya_a: {
    callId: "call_priya_a",
    title: "Inbound call — brake inspection",
    createdAt: iso(2, 12, 15),
    durationSec: 201,
    recordingUrl: null,
    outcome: "Appointment booked",
    sentiment: "Positive",
    aiQuality: "Good",
    appointment: { date: "today", time: "11:00 AM", service: "Brake inspection" },
    summaryPoints: ["Brakes squealing on 2022 Civic", "Booked 11:00 AM inspection"],
    messages: [
      { role: "agent", text: "Apex Auto Service, Vini here — how can I help?", atSec: 2 },
      { role: "customer", text: "My brakes have been squealing, I think they need a look.", atSec: 9 },
      { role: "agent", text: "Let's get that inspected. I can do tomorrow 11:00 AM — works?", atSec: 18 },
      { role: "customer", text: "Yes please.", atSec: 26 },
    ],
  },
  call_omar_a: {
    callId: "call_omar_a",
    title: "Inbound call — brake pad quote",
    createdAt: iso(1, 13, 10),
    durationSec: 187,
    recordingUrl: null,
    outcome: "Callback scheduled",
    sentiment: "Neutral",
    aiQuality: "Fair",
    appointment: null,
    summaryPoints: ["Customer wants price for front brake pads on Silverado", "Parts pricing unavailable to agent — callback created for advisor"],
    messages: [
      { role: "agent", text: "Apex Auto Service, this is Vini.", atSec: 2 },
      { role: "customer", text: "How much for front brake pads on a 2019 Silverado?", atSec: 6 },
      { role: "agent", text: "I don't have exact parts pricing, but I can have advisor Diaz call you back today with a quote. Would that work?", atSec: 14 },
      { role: "customer", text: "Yeah, have them call me.", atSec: 25 },
    ],
  },
  call_hank_a: {
    callId: "call_hank_a",
    title: "Inbound call — warranty question",
    createdAt: iso(2, 15, 2),
    durationSec: 243,
    recordingUrl: null,
    outcome: "Escalated to advisor",
    sentiment: "Negative",
    aiQuality: "Good",
    appointment: null,
    summaryPoints: ["Warranty coverage for transmission service unclear", "Escalated to K. Shah with full context"],
    messages: [
      { role: "agent", text: "Apex Auto Service, Vini speaking.", atSec: 2 },
      { role: "customer", text: "I was told my transmission service was covered under warranty and now I got a bill.", atSec: 8 },
      { role: "agent", text: "I'm sorry about the confusion. Warranty determinations need your advisor — I'm connecting your case to K. Shah right now, and you'll hear back within the hour.", atSec: 22 },
      { role: "customer", text: "Fine, but I want this sorted today.", atSec: 39 },
    ],
  },
  call_gerald_a: {
    callId: "call_gerald_a",
    title: "Inbound call — loaner inquiry",
    createdAt: iso(3, 9, 55),
    durationSec: 96,
    recordingUrl: null,
    outcome: "Query resolved",
    sentiment: "Positive",
    aiQuality: "Good",
    appointment: null,
    summaryPoints: ["Asked about loaner availability next week", "Informed loaners bookable with any service over 2 hours"],
    messages: [
      { role: "agent", text: "Apex Auto Service, this is Vini.", atSec: 2 },
      { role: "customer", text: "Do you guys have loaner cars for next week?", atSec: 6 },
      { role: "agent", text: "Yes — loaners are available with any service booked over two hours. Want me to set one up with an appointment?", atSec: 12 },
      { role: "customer", text: "Not yet, just checking. Thanks.", atSec: 22 },
    ],
  },
}

// ---------------------------------------------------------------- data access

/**
 * Live-first data access: try the real proxy, fall back to mock.
 * Phase 2: once .env.local proxy creds exist, the live path just starts working.
 */
export async function getConversations(customerId: string): Promise<MockConversation[]> {
  try {
    const res = await fetch(`/api/conversations?customerId=${encodeURIComponent(customerId)}&department=service`)
    if (res.ok) {
      const json = await res.json()
      const list = json?.conversations ?? json?.data ?? null
      if (Array.isArray(list) && list.length) return list as MockConversation[]
    }
  } catch {
    /* proxy absent — fall through to mock */
  }
  return MOCK_CONVERSATIONS[customerId] ?? []
}

// ---------------------------------------------------------------- journey / handling
// Pattern-matched to the sales inbox (intelligent-console.vercel.app/max-2/sales/inbox):
// AI summary, handling status + takeover, campaign strip, journey timeline, tags.

export interface JourneyEvent {
  id: string
  glyph: string
  title: string
  detail: string
  dayLabel: string
  at: string // ISO — merged chronologically into the thread
}

export interface CustomerJourney {
  tags: { label: string; tone: "brand" | "danger" | "success" | "warning" | "neutral" }[]
  handledBy: "ai" | "human"
  summary: string
  campaign?: { name: string; code: string; day: number; of: number; status: "ACTIVE" | "ENDED" }
  events: JourneyEvent[]
  nextScheduled?: { when: string; detail: string }
}

export const CUSTOMER_JOURNEYS: Record<string, CustomerJourney> = {
  cust_alicia: {
    tags: [{ label: "Appointment today", tone: "brand" }, { label: "At risk", tone: "warning" }],
    handledBy: "ai",
    summary: "Booked a 2:00 PM coolant flush for today. Replied she may be 15 minutes late — needs a human confirmation that the slot still works.",
    campaign: { name: "Appointment Reminder", code: "CMP-114", day: 1, of: 2, status: "ACTIVE" },
    events: [
      { id: "je_a1", glyph: "person_add", title: "Customer engaged", detail: "Inbound call — coolant flush inquiry", dayLabel: "Day 0", at: iso(1, 15, 18) },
      { id: "je_a2", glyph: "event_available", title: "Appointment booked", detail: "Today 2:00 PM with advisor Okafor", dayLabel: "Day 0", at: iso(1, 15, 23) },
      { id: "je_a3", glyph: "campaign", title: "Reminder scheduled", detail: "Enrolled in D-1 appointment reminder", dayLabel: "Day 0", at: iso(1, 15, 24) },
    ],
    nextScheduled: { when: "In 1 hour", detail: "No-show recovery text if she hasn't arrived by 2:20 PM" },
  },
  cust_marcus: {
    tags: [{ label: "Booked", tone: "success" }],
    handledBy: "ai",
    summary: "Booked an oil change for Thursday 8:30 AM on the first call. No open questions.",
    campaign: { name: "Appointment Reminder", code: "CMP-114", day: 0, of: 2, status: "ACTIVE" },
    events: [
      { id: "je_m1", glyph: "event_available", title: "Appointment booked", detail: "Thursday 8:30 AM with advisor Shah", dayLabel: "Day 0", at: iso(0, 9, 8) },
    ],
    nextScheduled: { when: "Wed evening", detail: "D-1 reminder text for Thursday appointment" },
  },
  cust_priya: {
    tags: [{ label: "No-show", tone: "danger" }, { label: "Callback due", tone: "warning" }],
    handledBy: "ai",
    summary: "Missed her 11:00 AM brake inspection today. Recovery text sent; callback past SLA by 95 minutes.",
    campaign: { name: "No-show Recovery", code: "CMP-118", day: 0, of: 3, status: "ACTIVE" },
    events: [
      { id: "je_p1", glyph: "event_available", title: "Appointment booked", detail: "11:00 AM brake inspection", dayLabel: "Day -2", at: iso(2, 12, 20) },
      { id: "je_p2", glyph: "event_busy", title: "No-show", detail: "Did not arrive for 11:00 AM slot", dayLabel: "Day 0", at: iso(0, 11, 15) },
      { id: "je_p3", glyph: "campaign", title: "Recovery started", detail: "Enrolled in no-show recovery cadence", dayLabel: "Day 0", at: iso(0, 11, 18) },
    ],
    nextScheduled: { when: "In 2 hours", detail: "Recovery call attempt 2 if no reply to text" },
  },
  cust_wanda: {
    tags: [{ label: "Recall open", tone: "danger" }, { label: "Parts on order", tone: "neutral" }],
    handledBy: "ai",
    summary: "Waiting on a recall part for her RAV4. Asked yesterday if it's in stock — parts ETA update owed.",
    campaign: { name: "Recall — Airbag Q3", code: "CMP-101", day: 12, of: 30, status: "ACTIVE" },
    events: [
      { id: "je_w1", glyph: "campaign", title: "Recall outreach", detail: "Contacted via airbag recall campaign", dayLabel: "Day 0", at: iso(12, 10, 0) },
      { id: "je_w2", glyph: "build", title: "Part ordered", detail: "Replacement part on order", dayLabel: "Day 11", at: iso(1, 9, 30) },
    ],
    nextScheduled: { when: "On part arrival", detail: "Auto-text to schedule installation" },
  },
  cust_omar: {
    tags: [{ label: "Quote pending", tone: "warning" }],
    handledBy: "human",
    summary: "Wants a price for front brake pads on his Silverado. Advisor Diaz owns the callback with the quote.",
    events: [
      { id: "je_o1", glyph: "support_agent", title: "Handed to advisor", detail: "Parts pricing needs advisor Diaz", dayLabel: "Day 0", at: iso(1, 13, 14) },
    ],
    nextScheduled: { when: "Today", detail: "Advisor callback with brake pad quote" },
  },
  cust_sophie: {
    tags: [{ label: "Confirmed", tone: "success" }],
    handledBy: "ai",
    summary: "Confirmed Friday 4:00 PM for her 30k-mile service. Nothing pending.",
    events: [
      { id: "je_s1", glyph: "event_available", title: "Appointment confirmed", detail: "Friday 4:00 PM, 30k-mile service", dayLabel: "Day 0", at: iso(2, 10, 31) },
    ],
  },
  cust_hank: {
    tags: [{ label: "Escalated", tone: "danger" }],
    handledBy: "human",
    summary: "Disputes a bill for transmission service he believed was under warranty. Escalated to advisor Shah with full context — wants resolution today.",
    events: [
      { id: "je_h1", glyph: "support_agent", title: "Escalated", detail: "Warranty dispute routed to advisor Shah", dayLabel: "Day 0", at: iso(2, 15, 7) },
    ],
    nextScheduled: { when: "Within the hour", detail: "Advisor Shah callback on warranty coverage" },
  },
  cust_gerald: {
    tags: [],
    handledBy: "ai",
    summary: "Asked about loaner availability; informed loaners come with 2h+ services. No follow-up requested.",
    events: [],
  },
}
