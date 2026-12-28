import calls from './calls.json';

export const demos = {
  vet: {
    tab: 'A vet, after closing', sub: 'Sunday, 8:47pm', kind: 'call', src: '/audio/vet.mp3', ...calls.vet,
    who: ['AI receptionist', 'Caller'], to: 'Sent to Harbour Street Vets',
    note: [['Calling about', 'Dog ate chocolate, about 20 minutes ago', 14.5], ['Pet', 'Biscuit', 27.1], ['Urgency', 'Emergency', 28], ['Done', 'Connected to the emergency hospital', 31], ['For the team', 'Check on Biscuit in the morning', 31.6]],
  },
  dental: {
    tab: 'A dentist, in the evening', sub: 'Tuesday, 7:40pm', kind: 'call', src: '/audio/dental.mp3', ...calls.dental,
    who: ['AI receptionist', 'Caller'], to: 'Sent to Marlow Road Dental',
    note: [['Calling about', 'Joining as a new patient', 11], ['Worth knowing', 'Nervous about dentists', 18], ['Name', 'Daniel Price', 33], ['Done', 'Check-up booked, Thursday 10am', 35.2], ['Price given', '£65', 36]],
  },
  plumbing: {
    tab: 'A plumber, line busy', sub: 'Friday, 11:15am', kind: 'call', src: '/audio/plumbing.mp3', ...calls.plumbing,
    who: ['AI receptionist', 'Caller'], to: 'Sent to Ridgeline Plumbing',
    note: [['Calling about', 'Water heater leaking in the garage', 11], ['Name', 'Marcus', 18.3], ['Address', '42 Alder Lane', 18.4], ['Urgency', 'Today', 25.6], ['Done', 'On-call plumber alerted', 28]],
  },
  studio: {
    tab: 'An art studio, on WhatsApp', sub: 'Hindi chat, read aloud', kind: 'chat', src: '/audio/studio.mp3', ...calls.studio,
    who: ['AI assistant', 'Customer'], to: 'Sent to Rang Art Studio',
    note: [['Asking about', 'Weekend drawing class', 9], ['Price given', '₹2,400 a month', 15.4], ['Name', 'Rohit', 23.6], ['Done', 'Free trial booked, Saturday 11am', 27.6]],
  },
};
