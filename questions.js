// Edit the brief here. After adding, removing or renaming a question, update
// FIELDS in google-script/Code.gs too (run: node check-fields.js).
window.BRIEF = {
  directions: [
    { id: 'wordmark', name: 'Wordmark', about: 'The name itself is the logo, set in distinctive lettering.',
      pro: 'Puts your name first, so people learn it quickly.', con: 'Long names get hard to read at small sizes.' },
    { id: 'combo', name: 'Combination mark', about: 'A simple icon beside the name. The two can be used together or apart.',
      pro: 'The most flexible option, from profile picture to shop sign.', con: 'Needs a clear idea behind the icon, or it feels generic.' },
    { id: 'mascot', name: 'Mascot', about: 'An illustrated character that becomes the face of the brand.',
      pro: 'Warm, memorable and hard to copy.', con: 'Needs a simpler version for small sizes, and can feel too casual for some businesses.' },
    { id: 'badge', name: 'Emblem / badge', about: 'The name set inside a shape, like a seal or a stamp.',
      pro: 'Feels established and prints well on stickers and packaging.', con: 'Small lettering is hard to read on phones.' }
  ],
  sections: [
    { id: 'about', t: 'About the business', why: 'The basics, so the brand fits the business you run today and the one you want to grow into.', q: [
      { id: 'contact', t: 'Your name', ty: 'text', req: 1, ac: 'name' },
      { id: 'role', t: 'Your role in the business', ty: 'text', ac: 'organization-title' },
      { id: 'reach', t: 'Best email or WhatsApp number', ty: 'text', req: 1 },
      { id: 'business', t: 'Business name', h: 'Write it exactly as the new brand should use it.', ty: 'text', req: 1, ac: 'organization' },
      { id: 'nameNote', t: 'Anything we should know about the name?', h: 'For example a new name you are considering, or a different name people use for you.', ty: 'area' },
      { id: 'links', t: 'Website and social media links', ty: 'area' },
      { id: 'offer', t: 'What do you sell or do?', h: 'Describe it as you would to a new customer.', ty: 'area' },
      { id: 'started', t: 'When did the business start?', ty: 'text' },
      { id: 'grow', t: 'Which product or service do you most want to grow in the next year?', ty: 'text' }
    ] },
    { id: 'why', t: 'Why now', why: 'New branding has to solve a real problem. This tells us what is not working and what must not change.', q: [
      { id: 'stage', t: 'What do you need?', ty: 'radio', o: ['A brand for a new business', 'A refresh of our current brand', 'A complete rebrand', 'Not sure yet'] },
      { id: 'problems', t: 'What is not working with the current brand?', h: 'Skip this if the business is new.', ty: 'check', o: ['Logo is hard to read at small sizes', 'Looks less premium than what we sell', 'Does not show everything we do', 'Hard to print', 'Looks different everywhere', 'People get our name wrong', 'It feels dated'] },
      { id: 'keep', t: 'What must stay?', h: 'Colours, symbols, words or anything else customers already know you by.', ty: 'area' },
      { id: 'avoid', t: 'What do you never want to see in the new brand?', ty: 'area' },
      { id: 'success', t: 'A year from now, what would make this a success?', h: 'For example higher prices, bigger clients or a new location.', ty: 'area' }
    ] },
    { id: 'people', t: 'Your customers', why: 'We design for the people who buy. Their tastes decide how bold or refined the brand should be.', q: [
      { id: 'audience', t: 'Who buys from you most often?', h: 'Age, location, job, or what is happening in their life when they need you.', ty: 'area' },
      { id: 'price', t: 'Where do your prices sit compared with competitors?', ty: 'radio', o: ['More affordable', 'About the same', 'A little higher', 'Clearly premium'] },
      { id: 'priceGoal', t: 'Where do you want them to sit?', ty: 'radio', o: ['Stay where we are', 'Move up a little', 'Move clearly premium'] },
      { id: 'words', t: 'Three words customers use about you', ty: 'text' },
      { id: 'found', t: 'How do new customers usually find you?', ty: 'check', o: ['Instagram', 'TikTok', 'LinkedIn', 'WhatsApp', 'Google', 'Referrals', 'Events', 'Walk-ins', 'Other'] }
    ] },
    { id: 'feel', t: 'Brand personality', why: 'These set the tone for type, colour and imagery. There are no right answers.', q: [
      { id: 'p1', t: 'Playful or serious?', ty: 'scale', l: 'Playful', r: 'Serious' },
      { id: 'p2', t: 'Traditional or modern?', ty: 'scale', l: 'Traditional', r: 'Modern' },
      { id: 'p3', t: 'Bold or quiet?', ty: 'scale', l: 'Bold', r: 'Quiet' },
      { id: 'p4', t: 'Local or international?', ty: 'scale', l: 'Local', r: 'International' },
      { id: 'p5', t: 'Accessible or exclusive?', ty: 'scale', l: 'Accessible', r: 'Exclusive' },
      { id: 'party', t: 'If the brand walked into a party, how would it come across?', ty: 'area' }
    ] },
    { id: 'logo', t: 'Logo direction', dirs: 1, why: 'Here is one made-up fruit brand, Pomelo, drawn four ways. Judge the type of logo, not the style. What you dislike is as useful as what you love.', q: [
      { id: 'pick', t: 'If you had to choose one today, which would it be?', ty: 'radio', o: ['Wordmark', 'Combination mark', 'Mascot', 'Emblem / badge', 'Let the designer propose'] },
      { id: 'logoNote', t: 'Anything else about the logo?', ty: 'area' }
    ] },
    { id: 'look', t: 'Colour and type', why: 'Your instincts here give us a starting point, not a final answer.', q: [
      { id: 'colYes', t: 'Colours that feel right', ty: 'text' },
      { id: 'colNo', t: 'Colours to avoid', ty: 'text' },
      { id: 'type', t: 'Which lettering style feels like you?', ty: 'radio', o: ['Hand-drawn script', 'Rounded and friendly', 'Elegant serif', 'Clean and modern', 'Let the designer propose'] }
    ] },
    { id: 'use', t: 'Where the brand will live', why: 'We test the design on these before you see the final version.', q: [
      { id: 'places', t: 'Where will it appear?', ty: 'check', o: ['Social media', 'Website', 'App or software', 'Packaging', 'Stickers and labels', 'Business cards and stationery', 'Presentations', 'Uniforms or merchandise', 'Shop or office sign', 'Vehicles', 'Video and motion', 'Other'] },
      { id: 'first', t: 'Which three matter most for launch?', ty: 'text' }
    ] },
    { id: 'refs', t: 'Competitors and inspiration', why: 'Seeing who you are up against helps us make you look different from them.', q: [
      { id: 'comp', t: 'Who do customers compare you with?', h: 'Names, websites or social media handles.', ty: 'area' },
      { id: 'admire', t: 'Which brands do you admire, and why?', h: 'They can be from any industry.', ty: 'area' },
      { id: 'files', t: 'Link to your current logo and photos', h: 'A Google Drive or Dropbox link works. Check that anyone with the link can view it.', ty: 'text' }
    ] },
    { id: 'plan', t: 'Timeline and approval', why: 'So we plan the work around your calendar.', q: [
      { id: 'deadline', t: 'Is there a date the brand must be ready by?', ty: 'text' },
      { id: 'decider', t: 'Who approves the final design?', ty: 'radio', o: ['Only me', 'Me and a partner', 'A team or board'] },
      { id: 'budget', t: 'Budget range (optional)', h: 'Include the currency.', ty: 'text' },
      { id: 'extra', t: 'Anything else we should know?', ty: 'area' }
    ] }
  ]
};
window.BRIEF.fields = window.BRIEF.sections.flatMap(s => [
  ...(s.dirs ? window.BRIEF.directions.flatMap(d => [
    { id: 'r_' + d.id, t: 'Your reaction to the ' + d.name.toLowerCase(), label: 'Reaction: ' + d.name, ty: 'radio', o: ['Love it', 'Could work', 'Not for us'] },
    { id: 'n_' + d.id, t: 'What do you like or dislike about it?', label: 'Notes: ' + d.name, ty: 'area' }]) : []),
  ...s.q
]);
