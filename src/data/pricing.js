// ─────────────────────────────────────────────────────────────
//  EDIT YOUR PRICES HERE. Nothing else needs to change.
//  wage = full-time receptionist pay seen in job ads (Dec 2026).
//  words = the wording that changes for each region.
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

const callsLead = 'I set up AI receptionists for small businesses. They answer the calls your team can’t: at night, at weekends, and when the line is already busy.';
const wageNote = (place) => `Receptionist cost is full-time pay in job ads I checked in December 2026, for ${place}.`;
const agree = 'Before launch we agree in writing what is kept from each call, where it’s stored, and when it’s deleted. That includes the phone and AI services behind it. It’s never sold.';

const us = {
  lang: 'en-US', from: '$249',
  plans: phonePlans({ starter: '$249', growth: '$449', starterSetup: '$499', growthSetup: '$799', minute: '$0.35' }),
};

export const regions = {
  IN: {
    label: 'India', title: 'India', demo: 'studio', lang: 'en-IN', from: '₹2,999',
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
    words: {
      lead: 'I set up AI receptionists for small businesses. They answer the WhatsApp messages and calls your team can’t: at night, on Sundays, and when everyone is busy.',
      tally: 'nobody replies.',
      days: 'Nights, Sundays and festivals',
      many: 'Several customers at once',
      wage: '₹10,000 to ₹30,000', wageNote: wageNote('India'),
      route: 'Keep your number. Catch the customers you miss.',
      step1: 'A customer messages', step1b: 'Or calls, on the number they’ve always used.',
      step2b: 'You’re closed, or busy with someone else.',
      step3: 'The AI replies', step4b: 'Who it was, what they need, how urgent it is.',
      number: 'No. It works on your business’s WhatsApp number. On the calls plan, you also forward the calls you don’t answer.',
      speaks: 'English and Hindi, on WhatsApp and on calls.',
      data: agree,
    },
  },
  AU: {
    label: 'Australia', title: 'Australia', demo: 'vet', lang: 'en-AU', from: 'A$349',
    plans: phonePlans({ starter: 'A$349', growth: 'A$649', starterSetup: 'A$699', growthSetup: 'A$1,099', minute: 'A$0.50' }),
    words: { lead: callsLead, days: 'Nights, Sundays and public holidays', wage: 'About A$5,600', wageNote: wageNote('Australia'), data: agree },
  },
  GB: {
    label: 'UK', title: 'the UK', demo: 'dental', lang: 'en-GB', from: '£199',
    plans: phonePlans({ starter: '£199', growth: '£349', starterSetup: '£399', growthSetup: '£649', minute: '£0.28' }),
    words: { lead: callsLead, days: 'Nights, Sundays and bank holidays', wage: '£2,080 to £2,580', wageNote: wageNote('the UK'), data: `${agree} We both sign a data processing agreement, which UK GDPR asks for.` },
  },
  EU: {
    label: 'Europe', title: 'Europe', demo: 'dental', lang: 'en-GB', from: '€239', clock24: true,
    plans: phonePlans({ starter: '€239', growth: '€419', starterSetup: '€479', growthSetup: '€769', minute: '€0.33' }),
    words: { lead: callsLead, days: 'Nights, Sundays and public holidays', wage: 'A full-time salary', wageNote: '', speaks: 'English for now. If your callers mostly speak another language, message me before you decide.', data: `${agree} We both sign a data processing agreement, which GDPR asks for.` },
  },
  US: {
    label: 'US', title: 'the US', demo: 'plumbing', ...us,
    words: { lead: callsLead, days: 'Nights, Sundays and holidays', wage: '$4,330 to $5,200', wageNote: wageNote('the US'), data: agree, notfor: 'Medical and dental practices in the US, for now. They need extra privacy agreements that I don’t have in place yet.' },
  },
  XX: {
    label: 'Elsewhere', title: 'US dollars', demo: 'vet', ...us, lang: 'en',
    words: { lead: callsLead, days: 'Nights, Sundays and public holidays', wage: '$4,330 to $5,200', wageNote: wageNote('the US'), data: agree },
  },
};

// Countries that get the Europe prices: the EU, plus Norway, Iceland, Liechtenstein and Switzerland.
export const europe = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO IS LI CH'.split(' ');

export const contact = { whatsapp: '918826008984', email: 'desh.anvit@gmail.com' };
