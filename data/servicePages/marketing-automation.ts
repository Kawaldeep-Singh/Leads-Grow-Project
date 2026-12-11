export const marketingAutomation = {
  slug: 'marketing-automation',
  hero: {
    eyebrow: 'Marketing Automation',
    lines: ['Make Marketing Smarter.', 'Make Business', 'Easier.'],
    text: 'Automate WhatsApp, SMS, Email and customer communication with smart messaging, chatbots and notifications that save time and keep your customers connected.',
  },
  what: {
    title: 'What Is Marketing Automation?',
    text: 'Marketing automation helps businesses automate everyday marketing and customer communication through smart tools and workflows. From WhatsApp, SMS and Email messages to chatbots, reminders and customer notifications, it helps businesses save time, stay connected with customers and manage communication more efficiently.',
  },
  benefits: {
    subLabel: 'Benefits of Marketing Automation',
    points: [
      'Save Time with Automated Communication',
      'Engage Customers at the Right Time',
      'Automate Routine Marketing Tasks',
      'Improve Customer Experience',
      'Stay Connected with Your Customers',
      'Simplify Marketing & Follow-ups',
    ],
  },
  offer: {
    title: 'What We Offer',
    text: 'From automated messages and notifications to chatbots and customer engagement, we provide smart automation solutions that help your business communicate better, save time and stay connected with customers.',
    subLabel: 'Our Services',
    items: [
      'WhatsApp Automation',
      'SMS & Email Automation',
      'WhatsApp Chatbot',
      'Website Chat & Chatbot',
      'Customer Engagement & Notifications',
      'WhatsApp Template Approval & Meta Setup',
      'SMS DLT Registration & Template Approval',
    ],
  },
  showSubLabels: false,
  // mounted from existing components (no copy here): "Why Leads Grow" (Home), "Industries We Serve" (same as the Digital Marketing page), the Home "Counters"
  sections: ['hero', 'what', 'benefits', 'offer', 'whyLeadsGrow', 'industries', 'counters'],
} as const;

export type MarketingAutomationContent = typeof marketingAutomation;
