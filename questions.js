// Edit the brief here. After adding, removing or renaming a question, update
// FIELDS in google-script/Code.gs too (run: node check-fields.js).
window.BRIEF = {
  directions: [
    { id: "wordmark", name: "Wordmark", about: "The name itself is the logo, set in distinctive lettering.",
      pro: "Puts your name first, so people learn it quickly.", con: "Long names get hard to read at small sizes.",
      // file in img/, caption, width, height
      imgs: [
        ["wordmark-1.jpg", "Orvel", 635, 795],
        ["wordmark-2.jpg", "Disney+", 900, 339],
        ["wordmark-3.jpg", "Drinkeet", 564, 589],
        ["wordmark-4.jpg", "Spark", 635, 636],
        ["wordmark-5.jpg", "Google", 900, 364],
        ["wordmark-6.jpg", "Famous wordmarks", 752, 900]
      ] },
    { id: "lettermark", name: "Lettermark (monogram)", about: "The initials of the name, drawn as one mark.",
      pro: "Turns a long name into something short that fits anywhere.", con: "New customers will not know what the initials stand for, so the full name has to appear beside it at first.",
      // file in img/, caption, width, height
      imgs: [
        ["lettermark-1.jpg", "IBM and HBO", 766, 820],
        ["lettermark-2.jpg", "IGM", 900, 899],
        ["lettermark-3.jpg", "GR", 900, 675],
        ["lettermark-4.jpg", "Famous lettermarks", 900, 462],
        ["lettermark-5.jpg", "BSBC", 900, 900]
      ] },
    { id: "letterform", name: "Letterform", about: "A single letter, usually the first, shaped into a symbol.",
      pro: "Very simple, so it works well as a profile picture or app icon.", con: "Many brands share the same letter, so the drawing has to be distinctive.",
      // file in img/, caption, width, height
      imgs: [
        ["letterform-1.jpg", "Sarkpex", 600, 900],
        ["letterform-3.jpg", "Leaf letter", 898, 899],
        ["letterform-4.jpg", "Folded F", 900, 900],
        ["letterform-5.jpg", "Letter a", 815, 816]
      ] },
    { id: "pictorial", name: "Pictorial mark", about: "A picture of something people recognise, such as an apple or a shell.",
      pro: "Easy to remember, and it works in any language.", con: "The picture has to fit the business for years, even if what you sell changes.",
      // file in img/, caption, width, height
      imgs: [
        ["pictorial-1.jpg", "Apple and Shell", 766, 820],
        ["pictorial-2.jpg", "Formica and Artistic", 499, 900],
        ["pictorial-3.jpg", "Clubhouse", 660, 825],
        ["pictorial-4.jpg", "Star figure", 742, 514],
        ["pictorial-5.jpg", "Famous symbols", 900, 717],
        ["pictorial-6.jpg", "Symbol collection", 720, 900]
      ] },
    { id: "abstract", name: "Abstract mark", about: "A shape that suggests an idea or a feeling instead of showing an object.",
      pro: "Can be unique to you, and leaves room for the business to grow.", con: "Means little at first, so it takes time and repetition to build recognition.",
      // file in img/, caption, width, height
      imgs: [
        ["abstract-1.jpg", "Nike and Mastercard", 766, 820],
        ["abstract-2.jpg", "Asterisk study", 900, 900],
        ["abstract-3.jpg", "Agles and others", 900, 692],
        ["abstract-4.jpg", "Shape collection", 677, 900],
        ["abstract-5.jpg", "Fan", 473, 472],
        ["abstract-6.jpg", "Burst", 703, 702],
        ["abstract-7.jpg", "Wheel", 474, 355]
      ] },
    { id: "combo", name: "Combination mark", about: "A symbol or character joined with the name. They can be used together or apart.",
      pro: "The most flexible option, from profile picture to shop sign.", con: "Has more parts, so it needs a simpler version for small sizes.",
      // file in img/, caption, width, height
      imgs: [
        ["combo-1.jpg", "Kimbo Chicken", 437, 437],
        ["combo-2.jpg", "Chicken Chips & Chutney", 676, 846],
        ["combo-3.jpg", "Burger Holic", 502, 628],
        ["combo-4.jpg", "Medie Foods", 488, 516],
        ["combo-5.jpg", "Don Frolini", 521, 678],
        ["combo-6.jpg", "Burger Chew", 686, 604],
        ["combo-7.jpg", "Lacoste and Dropbox", 900, 862]
      ] },
    { id: "badge", name: "Emblem / badge", about: "The name set inside or around a shape, like a seal or a stamp.",
      pro: "Feels established and prints well on stickers and packaging.", con: "Small lettering is hard to read on phones.",
      // file in img/, caption, width, height
      imgs: [
        ["badge-1.jpg", "Afro Spice Bistro", 888, 889],
        ["badge-2.jpg", "The Art Kitchen", 900, 704],
        ["badge-3.jpg", "ThrillsBite", 899, 900],
        ["badge-4.jpg", "Sarax Kitchen", 759, 759],
        ["badge-5.jpg", "Pinto's", 900, 899],
        ["badge-6.jpg", "Soul Food", 787, 787],
        ["badge-7.jpg", "Best Burger", 759, 759]
      ] },
    { id: "dynamic", name: "Dynamic logo", about: "One logo with several versions that change to suit the place it appears.",
      pro: "Keeps the brand fresh across social media, packaging and video.", con: "Needs clear rules, or the versions stop looking like one brand.",
      // file in img/, caption, width, height
      imgs: [
        ["dynamic-1.jpg", "Beyond Sunday", 528, 488],
        ["dynamic-2.jpg", "Heist Films", 805, 805],
        ["dynamic-3.jpg", "Krumble", 847, 847],
        ["dynamic-4.jpg", "Airpen", 900, 674],
        ["dynamic-5.jpg", "Sophos Athletics", 720, 900],
        ["dynamic-6.jpg", "Hideout", 720, 900]
      ] }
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
    { id: 'logo', t: 'Logo direction', dirs: 1, why: 'These are eight ways to build a logo, with examples for each. The examples belong to other brands and designers. They show the type of logo, not a style we will copy. Tap one to see it larger.', q: [
      { id: 'pick', t: 'If you had to choose one today, which would it be?', ty: 'radio', o: ['Wordmark', 'Lettermark (monogram)', 'Letterform', 'Pictorial mark', 'Abstract mark', 'Combination mark', 'Emblem / badge', 'Dynamic logo', 'Let the designer propose'] },
      { id: 'logoNote', t: 'What do you like or dislike in these examples?', h: 'Name the ones you mean, for example "Krumble, because it feels playful".', ty: 'area' }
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
      { id: 'files', t: 'Link to your current logo and photos', h: 'A Google Drive or Dropbox link works. Check that anyone with the link can view it.', ty: 'text' },
      { id: 'media', t: 'Or add photos and videos here', ty: 'upload' }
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
  ...(s.dirs ? window.BRIEF.directions.map(d => (
    { id: 'r_' + d.id, t: 'Your reaction to the ' + d.name.toLowerCase(), label: 'Reaction: ' + d.name, ty: 'radio', o: ['Love it', 'Could work', 'Not for us'] })) : []),
  ...s.q.filter(q => q.ty !== 'upload')
]);
