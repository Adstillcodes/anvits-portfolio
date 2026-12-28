// ─────────────────────────────────────────────────────────────
//  EDIT YOUR PRICES HERE. Nothing else needs to change.
//  wage = full-time receptionist pay seen in job ads (Dec 2026).
// ─────────────────────────────────────────────────────────────
const phonePlans = (p) => [
  {
    name: 'Starter', price: p.starter, setup: p.starterSetup,
    line: 'For the calls you miss after hours.',
    includes: ['300 call minutes a month', 'Books into your calendar', 'A written note after every call'],
    extra: `${p.minute} for each extra minute`,
  },
  {
    name: 'Growth', price: p.growth, setup: p.growthSetup,
    line: 'For busy lines, day and night.',
    includes: ['1,000 call minutes a month', 'Everything in Starter', 'Text follow-up after calls', 'A link to your lead system'],
    extra: `${p.minute} for each extra minute`,
  },
];

const us = {
  plans: phonePlans({ starter: '$249', growth: '$449', starterSetup: '$499', growthSetup: '$799', minute: '$0.35' }),
  wage: '$4,330 to $5,200', from: '$249',
};

export const regions = {
  IN: {
    label: 'India', demo: 'studio', wage: '₹10,000 to ₹30,000', from: '₹2,999',
    plans: [
      {
        name: 'WhatsApp Lite', price: '₹2,999', setup: '₹4,999',
        line: 'For a small shop, studio or clinic.',
        includes: ['300 conversations a month', 'Replies in English and Hindi', 'Bookings and new enquiries saved'],
        extra: '₹5 for each extra conversation',
      },
      {
        name: 'WhatsApp Standard', price: '₹4,999', setup: '₹9,999',
        line: 'For steady daily enquiries.',
        includes: ['1,000 conversations a month', 'Everything in Lite', 'Appointment reminders'],
        extra: '₹4 for each extra conversation',
      },
      {
        name: 'WhatsApp and calls', price: '₹9,999', setup: '₹19,999',
        line: 'For businesses that live on the phone.',
        includes: ['1,000 conversations a month', '500 call minutes a month', 'Everything in Standard'],
        extra: '₹9 for each extra minute',
      },
    ],
  },
  AU: {
    label: 'Australia', demo: 'vet', wage: 'about A$5,600', from: 'A$349',
    plans: phonePlans({ starter: 'A$349', growth: 'A$649', starterSetup: 'A$699', growthSetup: 'A$1,099', minute: 'A$0.50' }),
  },
  GB: {
    label: 'United Kingdom', demo: 'dental', wage: '£2,080 to £2,580', from: '£199',
    plans: phonePlans({ starter: '£199', growth: '£349', starterSetup: '£399', growthSetup: '£649', minute: '£0.28' }),
  },
  US: { label: 'United States', demo: 'plumbing', ...us },
  XX: { label: 'Elsewhere', demo: 'vet', ...us },
};

export const contact = { whatsapp: '918826008984', email: 'desh.anvit@gmail.com' };
