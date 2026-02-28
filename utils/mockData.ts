
import { Agent, CallLog, CallStatus, Sentiment, Integration, Metric, Lead, Ticket, TeamMember, ApiKey, Webhook, RoutingRule, Report, JobListing, BlogPost, RoleType } from '../types.ts';

export const agents: Agent[] = [
  { id: '1', name: 'Sarah Miller', avatar: 'https://picsum.photos/100/100?random=1', status: 'Online', role: 'Support Lead' },
  { id: '2', name: 'John Doe', avatar: 'https://picsum.photos/100/100?random=2', status: 'Busy', role: 'AI Specialist' },
  { id: '3', name: 'Jane Smith', avatar: 'https://picsum.photos/100/100?random=3', status: 'Offline', role: 'Billing Agent' },
  { id: '4', name: 'AI Bot - Nova', avatar: 'https://picsum.photos/100/100?random=4', status: 'Online', role: 'Tier 1 Support' },
];

export const recentCalls: CallLog[] = [
  { id: '12345', customerName: 'John Doe', phoneNumber: '+1-555-1234', agent: 'OrderBot 3000', duration: '02:45', status: CallStatus.Completed, date: '2023-10-26 10:05 AM', sentiment: Sentiment.Positive, tags: ['Resolved'] },
  { id: '12346', customerName: 'Jane Smith', phoneNumber: '+1-555-5678', agent: 'SupportAI Alpha', duration: '05:12', status: CallStatus.Completed, date: '2023-10-26 09:58 AM', sentiment: Sentiment.Positive, tags: ['Escalated'] },
  { id: '12347', customerName: 'Unknown', phoneNumber: '+1-555-8765', agent: 'General Inquiries', duration: '00:30', status: CallStatus.Missed, date: '2023-10-26 09:45 AM', sentiment: Sentiment.Negative, tags: ['Callback'] },
  { id: '12348', customerName: 'Peter Jones', phoneNumber: '+1-555-4321', agent: 'OrderBot 3000', duration: '03:22', status: CallStatus.Completed, date: '2023-10-25 04:30 PM', sentiment: Sentiment.Positive, tags: ['Upsell'] },
  { id: '12349', customerName: 'Mary Williams', phoneNumber: '+1-555-9900', agent: 'SupportAI Alpha', duration: '01:55', status: CallStatus.Voicemail, date: '2023-10-25 03:15 PM', sentiment: Sentiment.Neutral, tags: ['Voicemail'] },
];

export const dashboardMetrics: Metric[] = [
  { label: 'Calls Today', value: '1,234', change: 5.2, trend: 'up' },
  { label: 'Avg. Resolution Time', value: '3m 45s', change: -1.1, trend: 'down' }, // down is good for time
  { label: 'CSAT Score', value: '92.8%', change: 0.8, trend: 'up' },
  { label: 'Active Agents', value: '12', change: 2.0, trend: 'up' },
];

export const integrationsList: Integration[] = [
  { id: 'sf', name: 'Salesforce', logo: 'https://cdn.worldvectorlogo.com/logos/salesforce-2.svg', status: 'Connected', description: 'Sync contacts and leads automatically.' },
  { id: 'hs', name: 'HubSpot', logo: 'https://cdn.worldvectorlogo.com/logos/hubspot.svg', status: 'Not Connected', description: 'Manage tickets and deals from VoxAssist.' },
  { id: 'slack', name: 'Slack', logo: 'https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg', status: 'Connected', description: 'Receive real-time alerts in your channels.' },
  { id: 'pd', name: 'Pipedrive', logo: 'https://cdn.worldvectorlogo.com/logos/pipedrive.svg', status: 'Action Required', description: 'Re-authentication needed.' },
  { id: 'zoho', name: 'Zoho CRM', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Zoho_Corporation_logo.png', status: 'Not Connected', description: 'Sync customer data and streamline workflows.' },
  { id: 'zendesk', name: 'Zendesk', logo: 'https://cdn.worldvectorlogo.com/logos/zendesk-1.svg', status: 'Connected', description: 'Create support tickets from calls.' },
];

export const leadsData: Lead[] = [
  { id: '1', name: 'Annette Black', company: 'Innovate Inc.', email: 'annette@innovate.com', status: 'Qualified', lastContact: '2 days ago', score: 85 },
  { id: '2', name: 'Cody Fisher', company: 'Tech Solutions', email: 'cody@techsol.com', status: 'Contacted', lastContact: '4 days ago', score: 72 },
  { id: '3', name: 'Wade Warren', company: 'Future Group', email: 'wade@future.com', status: 'New', lastContact: '1 week ago', score: 65 },
  { id: '4', name: 'Jane Cooper', company: 'Data Systems', email: 'jane@datasys.com', status: 'Qualified', lastContact: '3 hours ago', score: 91 },
  { id: '5', name: 'Guy Hawkins', company: 'Creative Co.', email: 'guy@creative.com', status: 'New', lastContact: '5 days ago', score: 45 },
];

export const ticketsData: Ticket[] = [
  { id: '12345', subject: 'Login issue on mobile app', requester: 'John Doe', status: 'Open', priority: 'High', agent: 'Sarah Miller', date: '2024-07-29' },
  { id: '12344', subject: 'Billing question', requester: 'Jane Smith', status: 'In Progress', priority: 'Medium', agent: 'John Doe', date: '2024-07-29' },
  { id: '12343', subject: 'Feature request: Dark Mode', requester: 'Alex Ray', status: 'Resolved', priority: 'Low', agent: 'AI Bot - Nova', date: '2024-07-28' },
  { id: '12342', subject: 'Cannot reset password', requester: 'Emily White', status: 'In Progress', priority: 'High', agent: 'Sarah Miller', date: '2024-07-28' },
  { id: '12341', subject: 'API integration help', requester: 'Chris Green', status: 'Closed', priority: 'Medium', agent: 'AI Bot - Nova', date: '2024-07-27' },
];

export const teamData: TeamMember[] = [
  { id: '1', name: 'Olivia Rhye', email: 'olivia@voxassist.ai', role: RoleType.Admin, status: 'Active', lastLogin: '2 hours ago', avatar: 'https://picsum.photos/100/100?random=10' },
  { id: '2', name: 'Phoenix Baker', email: 'phoenix@voxassist.ai', role: RoleType.Agent, status: 'Active', lastLogin: 'Yesterday', avatar: 'https://picsum.photos/100/100?random=11' },
  { id: '3', name: 'Lana Steiner', email: 'lana@voxassist.ai', role: RoleType.Viewer, status: 'Pending', lastLogin: 'Never', avatar: 'https://picsum.photos/100/100?random=12' },
  { id: '4', name: 'Drew Cano', email: 'drew@voxassist.ai', role: RoleType.Agent, status: 'Inactive', lastLogin: '2 weeks ago', avatar: 'https://picsum.photos/100/100?random=13' },
];

export const apiKeysData: ApiKey[] = [
  { id: '1', name: 'Production Server', prefix: 'va_pk_...a1b2', created: 'Oct 12, 2023', status: 'Active', lastUsed: '1,234' },
  { id: '2', name: 'Staging Environment', prefix: 'va_pk_...c3d4', created: 'Sep 28, 2023', status: 'Active', lastUsed: '567' },
  { id: '3', name: 'Old Dev Key', prefix: 'va_pk_...e5f6', created: 'Jul 1, 2023', status: 'Revoked', lastUsed: '0' },
];

export const webhooksData: Webhook[] = [
  { id: '1', url: 'https://api.your-crm.com/v1/hooks/vox', events: ['call.completed', 'lead.created'], status: 'Active' },
  { id: '2', url: 'https://hooks.slack.com/services/T000...', events: ['agent.unavailable'], status: 'Failing' },
];

export const routingRulesData: RoutingRule[] = [
  { id: '1', name: 'After-Hours Support', condition: 'Time is After 6 PM', action: 'Route to Voicemail', active: true, priority: 1 },
  { id: '2', name: 'Sales Inquiries', condition: 'Intent is "Sales"', action: 'Route to Sales Queue', active: true, priority: 2 },
  { id: '3', name: 'VIP Customer Support', condition: 'Caller is in "VIP List"', action: 'Hand off to Tier 2 Agent', active: true, priority: 3 },
];

export const reportsHistory: Report[] = [
  { id: '1', name: 'Q3 Agent Performance Review', date: 'Oct 2, 2023', type: 'Performance', status: 'Completed' },
  { id: '2', name: 'Weekly Usage Summary', date: 'Sep 28, 2023', type: 'Usage', status: 'Completed' },
  { id: '3', name: 'Live Chat Activity Log', date: 'Sep 25, 2023', type: 'Activity', status: 'In Progress' },
  { id: '4', name: 'September Billing Report', date: 'Sep 22, 2023', type: 'Usage', status: 'Failed' },
];

export const jobListings: JobListing[] = [
  { id: '1', title: 'Senior Backend Engineer', department: 'Engineering', location: 'Remote', type: 'Full-time' },
  { id: '2', title: 'Product Manager, AI Platforms', department: 'Product', location: 'New York, NY', type: 'Full-time' },
  { id: '3', title: 'Enterprise Account Executive', department: 'Sales', location: 'London, UK', type: 'Full-time' },
];

export const blogPosts: BlogPost[] = [
  { id: '1', title: 'The Future of Conversational AI in 2024', excerpt: 'Explore the upcoming trends and innovations that are shaping the future of AI-driven customer interactions.', date: 'January 15, 2024', category: 'AI in CX', image: 'https://picsum.photos/600/400?random=55' },
  { id: '2', title: 'VoxAssist AI: A Look Under the Hood', excerpt: 'A deep dive into the architecture and machine learning models that power our intelligent agents.', date: 'January 12, 2024', category: 'Product Updates', image: 'https://picsum.photos/600/400?random=56' },
  { id: '3', title: 'Case Study: How We Boosted CSAT by 40%', excerpt: 'Discover how our client, a leading e-commerce brand, leveraged VoxAssist AI to achieve unprecedented results.', date: 'January 10, 2024', category: 'Case Studies', image: 'https://picsum.photos/600/400?random=57' },
];

export const agentPerformanceData = [
  { id: '1', name: 'Sarah Jenkins', team: 'Enterprise Support', avatar: 'https://picsum.photos/100/100?random=101', overall: 96.8, resolution: '99%', csat: '4.9/5', adherence: '98%', handleTime: '3m 15s', trend: 'up' },
  { id: '2', name: 'AI Agent - Nova', team: 'AI Tier 1', avatar: 'https://picsum.photos/100/100?random=102', overall: 94.5, resolution: '98%', csat: '4.7/5', adherence: '100%', handleTime: '2m 45s', trend: 'up' },
  { id: '3', name: 'Michael Chen', team: 'General Inquiries', avatar: 'https://picsum.photos/100/100?random=103', overall: 85.3, resolution: '88%', csat: '4.5/5', adherence: '92%', handleTime: '4m 20s', trend: 'down' },
  { id: '4', name: 'Jessica Carter', team: 'Billing & Accounts', avatar: 'https://picsum.photos/100/100?random=104', overall: 79.1, resolution: '82%', csat: '4.2/5', adherence: '88%', handleTime: '5m 10s', trend: 'down' },
];

export const agentPerformanceChartData = [
   { name: 'CSAT', AI: 4.7, Human: 4.5 },
   { name: 'Resolution', AI: 98, Human: 95 },
   { name: 'Adherence', AI: 100, Human: 92 },
   { name: 'Speed', AI: 95, Human: 80 },
];

export const useCases = [
  { title: '24/7 Order Support', description: 'Provide round-the-clock assistance for order tracking and product inquiries to boost customer satisfaction.', icon: 'ShoppingCart', industry: 'E-commerce' },
  { title: 'Appointment Scheduling', description: 'Automate the booking and reminder process for patients, reducing no-shows and administrative workload.', icon: 'Calendar', industry: 'Healthcare' },
  { title: 'Lead Qualification', description: 'Instantly qualify leads from your website and route them to the right sales team members in the financial sector.', icon: 'Landmark', industry: 'Finance' },
  { title: 'Instant Lead Capture', description: 'Engage website visitors proactively to capture high-quality leads before they leave your site.', icon: 'Target', industry: 'Lead Generation' },
  { title: 'Patient Onboarding', description: 'Streamline the new patient registration process, collecting necessary information efficiently and securely.', icon: 'FileText', industry: 'Healthcare' },
  { title: 'Cart Abandonment Recovery', description: 'Proactively engage users who abandon their shopping carts with personalized offers to increase conversion rates.', icon: 'ShoppingCart', industry: 'E-commerce' },
];

export const adminUsersData = [
  { id: '1', name: 'Alex Johnson', email: 'alex.j@example.com', role: 'Administrator', status: 'Active', lastLogin: '2 hours ago', avatar: 'https://picsum.photos/50/50?random=90' },
  { id: '2', name: 'Maria Garcia', email: 'maria.g@example.com', role: 'Support Agent', status: 'Active', lastLogin: 'Yesterday', avatar: 'https://picsum.photos/50/50?random=91' },
  { id: '3', name: 'David Smith', email: 'david.s@example.com', role: 'Viewer', status: 'Pending', lastLogin: 'Never', avatar: 'https://picsum.photos/50/50?random=92' },
  { id: '4', name: 'Emily Chen', email: 'emily.c@example.com', role: 'Support Agent', status: 'Inactive', lastLogin: '2 weeks ago', avatar: 'https://picsum.photos/50/50?random=93' },
];

export const knowledgeBaseSources = [
  { name: 'Product_Manual_v2.pdf', type: 'File', date: '2023-10-26', status: 'Completed' },
  { name: 'https://voxassist.ai/pricing', type: 'URL', date: '2023-10-25', status: 'Processing' },
  { name: 'onboarding_guide.docx', type: 'File', date: '2023-10-24', status: 'Error' },
];

export const publicTeam = [
  { name: 'John Doe', role: 'Co-Founder & CEO', image: 'https://picsum.photos/200/200?random=110' },
  { name: 'Jane Smith', role: 'Co-Founder & CTO', image: 'https://picsum.photos/200/200?random=111' },
  { name: 'Michael Johnson', role: 'Lead AI Engineer', image: 'https://picsum.photos/200/200?random=112' },
  { name: 'Emily Davis', role: 'Head of Product', image: 'https://picsum.photos/200/200?random=113' },
];

export const testimonials = [
  { name: 'Jane Doe', role: 'Support Lead, Innovate Inc.', text: '"VoxAssist AI transformed our support, reducing response times by 90%! Our customer satisfaction scores have never been higher. A true game-changer."', image: 'https://picsum.photos/100/100?random=120' },
  { name: 'John Smith', role: 'CEO, Tech Solutions', text: '"The ease of implementation was incredible. We were up and running in a single day, and the AI\'s learning curve was surprisingly fast."', image: 'https://picsum.photos/100/100?random=121' },
  { name: 'Emily Carter', role: 'COO, Global Connect', text: '"An essential tool for any business serious about customer care. It\'s like having a superhuman support team available 24/7."', image: 'https://picsum.photos/100/100?random=122' },
  { name: 'Michael Brown', role: 'VP of Operations, NextGen Retail', text: '"Our agents are now free to focus on complex issues, as VoxAssist handles 80% of routine inquiries flawlessly. It\'s boosted morale and efficiency."', image: 'https://picsum.photos/100/100?random=123' },
  { name: 'Sarah Williams', role: 'Head of Customer Experience, Fintech Innovators', text: '"The analytics dashboard provides invaluable insights into our customer interactions. We\'re making smarter decisions thanks to the data."', image: 'https://picsum.photos/100/100?random=124' },
  { name: 'David Chen', role: 'Founder, E-commerce Startup', text: '"A must-have for scaling support without scaling costs. The ROI was clear within the first quarter. Highly recommended!"', image: 'https://picsum.photos/100/100?random=125' },
];

export const activityLogsData = [
  { id: '1', user: 'Olivia Rhye', email: 'olivia@example.com', avatar: 'https://picsum.photos/100/100?random=20', action: "Updated agent 'Sales Bot'", details: 'Changed the welcome message prompt.', ip: '192.168.1.1', timestamp: 'Oct 26, 2023, 10:15 AM' },
  { id: '2', user: 'Phoenix Baker', email: 'phoenix@example.com', avatar: 'https://picsum.photos/100/100?random=21', action: 'User logged in', details: 'Successful login from new device.', ip: '203.0.113.25', timestamp: 'Oct 26, 2023, 09:45 AM' },
  { id: '3', user: 'Lana Steiner', email: 'lana@example.com', avatar: 'https://picsum.photos/100/100?random=22', action: 'Invited new user', details: "Invited david@example.com as 'Agent'.", ip: '198.51.100.3', timestamp: 'Oct 25, 2023, 04:30 PM' },
  { id: '4', user: 'Phoenix Baker', email: 'phoenix@example.com', avatar: 'https://picsum.photos/100/100?random=21', action: 'Created new agent', details: "Agent 'Support Assistant' was created.", ip: '203.0.113.25', timestamp: 'Oct 25, 2023, 11:10 AM' },
  { id: '5', user: 'Olivia Rhye', email: 'olivia@example.com', avatar: 'https://picsum.photos/100/100?random=20', action: 'Updated billing settings', details: 'Changed payment method to **** 1234.', ip: '192.168.1.1', timestamp: 'Oct 24, 2023, 02:00 PM' },
  { id: '6', user: 'Demi Wilkinson', email: 'demi@example.com', avatar: 'https://picsum.photos/100/100?random=23', action: 'Permission change', details: "Lana's role changed from 'Agent' to 'Admin'.", ip: '198.51.100.3', timestamp: 'Oct 23, 2023, 05:55 PM' },
];

export const billingHistoryData = [
  { id: 'INV-20240723', date: 'July 23, 2024', description: 'VoxAssist AI - Pro Plan', amount: '$99.00', status: 'Paid', method: 'Visa ending in 1234' },
  { id: 'INV-20240623', date: 'June 23, 2024', description: 'VoxAssist AI - Pro Plan', amount: '$99.00', status: 'Paid', method: 'Visa ending in 1234' },
  { id: 'INV-20240523', date: 'May 23, 2024', description: 'VoxAssist AI - Pro Plan', amount: '$99.00', status: 'Failed', method: 'Visa ending in 1234' },
  { id: 'INV-20240423', date: 'April 23, 2024', description: 'VoxAssist AI - Pro Plan', amount: '$99.00', status: 'Paid', method: 'Visa ending in 1234' },
];

export const sentimentDetailsData = [
  { callId: '#8A3F-1', timestamp: '2023-10-26 14:30', agent: 'Jane Doe', sentiment: 'Positive', score: 9.2 },
  { callId: '#9C2E-5', timestamp: '2023-10-26 11:15', agent: 'John Smith', sentiment: 'Negative', score: 3.4 },
  { callId: '#B1D9-3', timestamp: '2023-10-25 18:45', agent: 'Alex Ray', sentiment: 'Neutral', score: 5.8 },
  { callId: '#F4A8-7', timestamp: '2023-10-25 09:05', agent: 'Jane Doe', sentiment: 'Positive', score: 8.9 },
];

export const depthDetailsData = [
  { id: '#8A2BE2', date: '2023-10-26', agent: 'BillingBot V2', intent: 'Payment Issue', turns: 12, complexity: 2.8, complexityLabel: 'Complex' },
  { id: '#00FFFF', date: '2023-10-26', agent: 'SupportPro', intent: 'Order Status', turns: 6, complexity: 1.1, complexityLabel: 'Simple' },
  { id: '#1C2541', date: '2023-10-25', agent: 'BillingBot V2', intent: 'Refund Request', turns: 9, complexity: 1.9, complexityLabel: 'Moderate' },
  { id: '#3A506B', date: '2023-10-25', agent: 'GeneralAssist', intent: 'General Inquiry', turns: 4, complexity: 0.8, complexityLabel: 'Simple' },
];

export const phoneNumbersData = [
  { id: '1', number: '+1 (555) 123-4567', label: 'Main Support Line', agent: 'Customer Service Bot', status: 'Active' },
  { id: '2', number: '+1 (555) 987-6543', label: 'Sales Inquiries', agent: 'Unassigned', status: 'Active' },
  { id: '3', number: '+1 (555) 246-8135', label: 'Billing Support', agent: 'Finance Assistant', status: 'Pending' },
];

export const faqHeatmapData = [
  { topic: 'Password Reset', type: 'Account', count: 180, color: 'bg-indigo-700' },
  { topic: 'Billing Inquiry', type: 'Billing', count: 150, color: 'bg-purple-700' },
  { topic: 'Order Status', type: 'Orders', count: 140, color: 'bg-purple-600' },
  { topic: 'Product Feature', type: 'Product', count: 120, color: 'bg-indigo-800' },
  { topic: 'Cancel Subscription', type: 'Account', count: 100, color: 'bg-gray-700' },
  { topic: 'Technical Issue', type: 'Tech', count: 90, color: 'bg-purple-600' },
  { topic: 'Update Account', type: 'Account', count: 80, color: 'bg-gray-700' },
  { topic: 'Refund Request', type: 'Billing', count: 75, color: 'bg-purple-700' },
  { topic: 'Login Help', type: 'Account', count: 60, color: 'bg-slate-700' },
  { topic: 'Service Outage', type: 'Tech', count: 50, color: 'bg-indigo-700' },
];

export const knowledgeGapsData = [
  { topic: 'Technical Issue', attempts: 1830, resolution: '65%', color: 'text-[#ef4444]' },
  { topic: 'Refund Request', attempts: 880, resolution: '72%', color: 'text-[#f59e0b]' },
  { topic: 'Product Feature', attempts: 1120, resolution: '78%', color: 'text-[#f59e0b]' },
  { topic: 'Billing Inquiry', attempts: 950, resolution: '85%', color: 'text-[#10b981]' },
  { topic: 'Login Help', attempts: 410, resolution: '89%', color: 'text-[#10b981]' },
];

export const caseStudies = [
  { id: '1', title: 'Global Connect Scales Support by 500%', company: 'Global Connect', industry: 'Telecommunications', impact: 'Reduced wait times by 95%', image: 'https://picsum.photos/600/400?random=130' },
  { id: '2', title: 'Fintech Innovators: Automated Fraud Detection', company: 'Fintech Innovators', industry: 'Finance', impact: 'Saved $2M in annual fraud costs', image: 'https://picsum.photos/600/400?random=131' },
  { id: '3', title: 'NextGen Retail: 24/7 Personal Shopping Assistant', company: 'NextGen Retail', industry: 'E-commerce', impact: 'Increased AOV by 25%', image: 'https://picsum.photos/600/400?random=132' },
];

export const pressReleases = [
  { id: '1', title: 'VoxAssist AI Raises $50M Series B to Expand Global Footprint', date: 'October 15, 2023', source: 'TechCrunch' },
  { id: '2', title: 'VoxAssist Launches New "Voice Engine 2.0" with Ultra-Low Latency', date: 'September 20, 2023', source: 'Press Release' },
  { id: '3', title: 'VoxAssist AI Named "Best AI Support Tool" by SaaS Weekly', date: 'August 10, 2023', source: 'SaaS Weekly' },
];
