const questionGroups = [
  [{ en: 'Human thoughts', te: 'మానవ ఆలోచనలు' }, [
    ['What kind of thought tends to stay with you after a long day?', 'రోజంతా గడిచాక మీ మనసులో ఏ రకమైన ఆలోచన నిలిచి ఉంటుంది?'],
    ['Do you trust a first impression when meeting someone new?', 'కొత్త వారిని కలిసినప్పుడు మొదటి అభిప్రాయాన్ని మీరు నమ్ముతారా?'],
    ['When your mind wanders, where does it usually go?', 'మీ మనసు విహరిస్తున్నప్పుడు సాధారణంగా ఎక్కడికి వెళ్తుంది?'],
    ['Which small thing can shift your whole perspective?', 'మీ దృక్పథాన్ని మొత్తం మార్చేసే చిన్న విషయం ఏది?'],
    ['Do you think better out loud or in quiet?', 'మీరు బయటకు మాట్లాడితే బాగా ఆలోచిస్తారా లేక నిశ్శబ్దంగా ఉంటేనా?'],
    ['What is something you wish more people asked about?', 'మరింత మంది అడగాలని మీరు కోరుకునే విషయం ఏమిటి?'],
    ['How do you decide whether an idea is worth following?', 'ఒక ఆలోచనను అనుసరించాలో లేదో మీరు ఎలా నిర్ణయిస్తారు?'],
  ]],
  [{ en: 'Dreams', te: 'కలలు' }, [
    ['If you could wake up somewhere new tomorrow, where would it be?', 'రేపు ఉదయం కొత్త ప్రదేశంలో మేల్కొనే అవకాశం ఉంటే ఎక్కడ ఉండాలనుకుంటున్నారు?'],
    ['Do you remember your dreams often?', 'మీకు మీ కలలు తరచుగా గుర్తుంటాయా?'],
    ['Which dream would you make time for this year?', 'ఈ సంవత్సరం మీరు ఏ కల కోసం సమయం కేటాయించాలనుకుంటున్నారు?'],
    ['Would you rather explore a place you have never seen or revisit a favorite?', 'ఎప్పుడూ చూడని ప్రదేశాన్ని అన్వేషించాలా లేక ఇష్టమైన ప్రదేశానికి మళ్లీ వెళ్లాలా?'],
    ['What does a perfect slow morning look like to you?', 'మీకు పరిపూర్ణమైన ప్రశాంత ఉదయం ఎలా ఉంటుంది?'],
    ['If you could instantly learn one skill, what would you choose?', 'వెంటనే ఒక నైపుణ్యాన్ని నేర్చుకునే అవకాశం ఉంటే మీరు ఏమి ఎంచుకుంటారు?'],
    ['What would you try if you knew you could not fail?', 'విఫలం కారని తెలిస్తే మీరు ఏమి ప్రయత్నిస్తారు?'],
  ]],
  [{ en: 'Interests', te: 'ఆసక్తులు' }, [
    ['What activity makes you lose track of time?', 'ఏ పని చేస్తున్నప్పుడు మీరు సమయాన్ని మర్చిపోతారు?'],
    ['Which topic could you happily learn about for hours?', 'మీరు గంటల తరబడి సంతోషంగా నేర్చుకోగల అంశం ఏది?'],
    ['Do you prefer making things or discovering things?', 'వస్తువులను సృష్టించడం ఇష్టమా లేక కొత్తవాటిని కనుగొనడం ఇష్టమా?'],
    ['What hobby would you like to pick up with a friend?', 'స్నేహితుడితో కలిసి ఏ అభిరుచిని ప్రారంభించాలనుకుంటున్నారు?'],
    ['Which kind of story do you reach for first?', 'మీరు ముందుగా ఏ రకమైన కథను ఎంచుకుంటారు?'],
    ['What is your ideal way to spend a free afternoon?', 'ఖాళీ మధ్యాహ్నాన్ని గడపడానికి మీకు ఇష్టమైన మార్గం ఏది?'],
    ['Do you enjoy trying a new interest before you know much about it?', 'మీకు పూర్తిగా తెలియకముందే కొత్త ఆసక్తిని ప్రయత్నించడం ఇష్టమా?'],
  ]],
  [{ en: 'Travel', te: 'ప్రయాణం' }, [
    ['Would you choose a quiet cabin, a lively city, or somewhere by the sea?', 'ప్రశాంతమైన క్యాబిన్, సందడిగా ఉండే నగరం, లేదా సముద్ర తీరం — ఏది ఎంచుకుంటారు?'],
    ['Do you prefer a detailed itinerary or room to improvise?', 'వివరణాత్మక ప్రణాళిక ఇష్టమా లేక అప్పటికప్పుడు నిర్ణయించుకునే స్వేచ్ఛ ఇష్టమా?'],
    ['What makes a place feel memorable to you?', 'ఒక ప్రదేశం మీకు గుర్తుండిపోయేలా చేసే విషయం ఏది?'],
    ['Would you rather travel by train, road, boat, or on foot?', 'రైలులో, రోడ్డు మార్గంలో, పడవలో, లేదా నడుస్తూ ప్రయాణించడం — ఏది ఇష్టం?'],
    ['What local experience would you look for first in a new place?', 'కొత్త ప్రదేశంలో మీరు ముందుగా ఏ స్థానిక అనుభవాన్ని వెతుకుతారు?'],
    ['Do you like revisiting familiar places?', 'పరిచయమైన ప్రదేశాలకు మళ్లీ వెళ్లడం మీకు ఇష్టమా?'],
    ['Who would you bring on a spontaneous weekend trip?', 'అకస్మాత్తుగా వేసుకున్న వారాంతపు ట్రిప్‌కు ఎవరిని తీసుకెళ్తారు?'],
  ]],
  [{ en: 'Technology', te: 'సాంకేతికత' }, [
    ['Which technology do you hope becomes easier to use?', 'ఏ సాంకేతికత ఉపయోగించడానికి మరింత సులభం కావాలని మీరు ఆశిస్తున్నారు?'],
    ['Do you enjoy learning how new apps and devices work?', 'కొత్త యాప్స్ మరియు పరికరాలు ఎలా పనిచేస్తాయో తెలుసుకోవడం మీకు ఇష్టమా?'],
    ['What would you automate to give yourself more free time?', 'మరింత ఖాళీ సమయం కోసం మీరు దేనిని ఆటోమేట్ చేస్తారు?'],
    ['Would you rather try an emerging tool early or wait for reviews?', 'కొత్త టూల్‌ను ముందుగానే ప్రయత్నిస్తారా లేక రివ్యూల కోసం వేచి ఉంటారా?'],
    ['How do you balance screen time with being present?', 'స్క్రీన్ టైమ్ మరియు వర్తమానంలో ఉండటం మధ్య సమతుల్యత ఎలా పాటిస్తారు?'],
    ['Which digital skill would you like to get better at?', 'మీరు ఏ డిజిటల్ నైపుణ్యంలో మెరుగవ్వాలనుకుంటున్నారు?'],
    ['What should technology help people do more often?', 'సాంకేతికత ప్రజలు మరింత తరచుగా ఏమి చేయడంలో సహాయపడాలి?'],
  ]],
  [{ en: 'Sports', te: 'క్రీడలు' }, [
    ['Would you rather play a team sport or challenge yourself solo?', 'టీమ్ స్పోర్ట్ ఆడటం ఇష్టమా లేక ఒంటరిగా సవాలు చేసుకోవడం ఇష్టమా?'],
    ['What makes a game fun even when you do not win?', 'గెలవకపోయినా ఆటను ఆసక్తికరంగా చేసే విషయం ఏది?'],
    ['Do you prefer watching a close match or playing one?', 'ఉత్కంఠభరితమైన మ్యాచ్ చూడటం ఇష్టమా లేక ఆడటం ఇష్టమా?'],
    ['Which outdoor activity would you try with a new group?', 'కొత్త బృందంతో ఏ అవుట్‌డోర్ యాక్టివిటీని ప్రయత్నిస్తారు?'],
    ['How do you like to celebrate a team win?', 'టీమ్ విజయాన్ని మీరు ఎలా జరుపుకోవడానికి ఇష్టపడతారు?'],
    ['Would you try a sport where you are a complete beginner?', 'మీరు పూర్తిగా కొత్తవారైన క్రీడను ప్రయత్నిస్తారా?'],
    ['What matters most to you in a friendly competition?', 'స్నేహపూర్వక పోటీలో మీకు అత్యంత ముఖ్యమైన విషయం ఏది?'],
  ]],
  [{ en: 'Music', te: 'సంగీతం' }, [
    ['What kind of music fits your mood today?', 'ఈరోజు మీ మూడ్‌కు ఏ రకమైన సంగీతం సరిపోతుంది?'],
    ['Would you rather discover a new artist or hear a favorite live?', 'కొత్త కళాకారుడిని కనుగొనడం ఇష్టమా లేక ఇష్టమైనవారిని లైవ్‌లో వినడం ఇష్టమా?'],
    ['Do you usually share music with friends?', 'మీరు సాధారణంగా స్నేహితులతో సంగీతాన్ని పంచుకుంటారా?'],
    ['Which sound brings back a strong memory for you?', 'ఏ శబ్దం మీకు బలమైన జ్ఞాపకాన్ని గుర్తుచేస్తుంది?'],
    ['Would you choose a small intimate gig or a big festival?', 'చిన్న ఆత్మీయ కచేరీ ఎంచుకుంటారా లేక పెద్ద ఫెస్టివల్ ఎంచుకుంటారా?'],
    ['What do you listen to when you need to focus?', 'దృష్టి పెట్టాల్సినప్పుడు మీరు ఏమి వింటారు?'],
    ['If you could learn an instrument today, which one?', 'ఈరోజు ఒక వాద్యాన్ని నేర్చుకోగలిగితే ఏది ఎంచుకుంటారు?'],
  ]],
  [{ en: 'Creativity', te: 'సృజనాత్మకత' }, [
    ['When you start a creative project, do you plan or explore?', 'సృజనాత్మక ప్రాజెక్ట్ మొదలుపెట్టేటప్పుడు ప్రణాళిక వేస్తారా లేక అన్వేషిస్తారా?'],
    ['What do you like making with your hands or ideas?', 'మీ చేతులతో లేదా ఆలోచనలతో ఏమి తయారుచేయడం ఇష్టం?'],
    ['Do you enjoy creative collaboration?', 'సృజనాత్మక సహకారం మీకు ఆనందం ఇస్తుందా?'],
    ['Which everyday object could use a more thoughtful design?', 'ఏ రోజువారీ వస్తువుకు మరింత ఆలోచనాత్మక డిజైన్ అవసరం?'],
    ['Would you rather write, draw, build, perform, or photograph?', 'రాయడం, గీయడం, నిర్మించడం, ప్రదర్శించడం, లేదా ఫోటోగ్రఫీ — ఏది ఇష్టం?'],
    ['What helps you move past a creative block?', 'సృజనాత్మక అడ్డంకిని దాటడానికి మీకు ఏది సహాయపడుతుంది?'],
    ['What is a project you would love to share with others?', 'ఇతరులతో పంచుకోవాలనుకునే ప్రాజెక్ట్ ఏమిటి?'],
  ]],
  [{ en: 'Problem solving', te: 'సమస్య పరిష్కారం' }, [
    ['When a plan changes, what is your first move?', 'ఒక ప్రణాళిక మారినప్పుడు మీ మొదటి అడుగు ఏమిటి?'],
    ['Do you prefer several quick options or one carefully tested answer?', 'కొన్ని వేగవంతమైన ఎంపికలు ఇష్టమా లేక జాగ్రత్తగా పరీక్షించిన ఒక్క సమాధానం ఇష్టమా?'],
    ['What helps you see a problem from another angle?', 'సమస్యను మరో కోణం నుండి చూడటానికి మీకు ఏది సహాయపడుతుంది?'],
    ['Would you ask for help early or work it out on your own first?', 'ముందుగానే సహాయం అడుగుతారా లేక మొదట మీరే ప్రయత్నిస్తారా?'],
    ['How do you respond when a solution does not work?', 'ఒక పరిష్కారం పనిచేయనప్పుడు మీరు ఎలా స్పందిస్తారు?'],
    ['Would you rather solve a logic puzzle or a practical challenge?', 'తర్కపూరిత పజిల్ పరిష్కరించడం ఇష్టమా లేక ఆచరణాత్మక సవాలా?'],
    ['How do you decide what to tackle first?', 'ముందుగా ఏ పనిని చేపట్టాలో మీరు ఎలా నిర్ణయిస్తారు?'],
  ]],
  [{ en: 'Future goals', te: 'భవిష్యత్ లక్ష్యాలు' }, [
    ['What would you like to make more space for in the coming year?', 'రాబోయే సంవత్సరంలో మీరు దేనికి ఎక్కువ స్థలం ఇవ్వాలనుకుంటున్నారు?'],
    ['Do you prefer setting a big goal or building a small daily habit?', 'పెద్ద లక్ష్యాన్ని నిర్దేశించుకోవడం ఇష్టమా లేక చిన్న రోజువారీ అలవాటును నిర్మించుకోవడం ఇష్టమా?'],
    ['What skill could open an interesting door for you?', 'ఏ నైపుణ్యం మీకు ఆసక్తికరమైన అవకాశాలను తెరుస్తుంది?'],
    ['What kind of work feels meaningful to you?', 'ఏ రకమైన పని మీకు అర్థవంతంగా అనిపిస్తుంది?'],
    ['Would you rather grow an existing strength or try something new?', 'ఇప్పటికే ఉన్న బలాన్ని పెంచుకోవాలా లేక కొత్తది ప్రయత్నించాలా?'],
    ['What would a good year look like beyond achievements?', 'విజయాలకు మించి ఒక మంచి సంవత్సరం ఎలా ఉండాలి?'],
    ['What is one step you could take toward a future idea?', 'భవిష్యత్ ఆలోచన వైపు మీరు వేయగల ఒక అడుగు ఏది?'],
  ]],
  [{ en: 'Decision making', te: 'నిర్ణయాలు తీసుకోవడం' }, [
    ['When two choices are close, what usually tips the balance?', 'రెండు ఎంపికలు దగ్గరగా ఉన్నప్పుడు ఏది నిర్ణయాన్ని మలుపు తిప్పుతుంది?'],
    ['Do you decide quickly or give yourself time to compare?', 'వేగంగా నిర్ణయం తీసుకుంటారా లేక పోల్చి చూడటానికి సమయం తీసుకుంటారా?'],
    ['Would you choose a sure thing or a thoughtful gamble?', 'నిశ్చితమైన ఎంపిక చేస్తారా లేక ఆలోచనాత్మకమైన సాహసం చేస్తారా?'],
    ['How much do other people’s opinions shape your decisions?', 'ఇతరుల అభిప్రాయాలు మీ నిర్ణయాలను ఎంతవరకు ప్రభావితం చేస్తాయి?'],
    ['What is one decision you are glad you made?', 'మీరు తీసుకున్నందుకు సంతోషించే ఒక నిర్ణయం ఏది?'],
    ['Would you rather have more information or more time?', 'ఎక్కువ సమాచారం కావాలా లేక ఎక్కువ సమయం కావాలా?'],
    ['When plans are uncertain, what helps you feel ready?', 'ప్రణాళికలు అనిశ్చితంగా ఉన్నప్పుడు మిమ్మల్ని సిద్ధంగా ఉంచేది ఏది?'],
  ]],
  [{ en: 'Personality preferences', te: 'వ్యక్తిత్వ ప్రాధాన్యతలు' }, [
    ['After a busy week, do you recharge alone or with a few people?', 'బిజీ వారం తర్వాత మీరు ఒంటరిగా రీఛార్జ్ అవుతారా లేక కొద్దిమందితోనా?'],
    ['Do you like direct feedback or a gentle lead-in?', 'నేరుగా ఇచ్చే అభిప్రాయం ఇష్టమా లేక సున్నితంగా చెప్పడం ఇష్టమా?'],
    ['Would you describe yourself as more curious or consistent?', 'మిమ్మల్ని మీరు ఎక్కువ కుతూహలపరుడిగా చూసుకుంటారా లేక స్థిరంగా ఉండేవారిగానా?'],
    ['Do you enjoy being the organizer in a group?', 'ఒక బృందంలో ఆర్గనైజర్‌గా ఉండటం మీకు ఇష్టమా?'],
    ['When meeting new people, do you speak first or listen first?', 'కొత్త వారిని కలిసినప్పుడు ముందుగా మాట్లాడతారా లేక ముందుగా వింటారా?'],
    ['Would you rather keep a routine or leave your schedule open?', 'రొటీన్‌ను పాటించడం ఇష్టమా లేక షెడ్యూల్‌ను ఖాళీగా ఉంచడం ఇష్టమా?'],
    ['What kind of environment helps you feel most at ease?', 'ఏ రకమైన వాతావరణంలో మీకు అత్యంత ప్రశాంతంగా అనిపిస్తుంది?'],
  ]],
  [{ en: 'Friendship', te: 'స్నేహం' }, [
    ['What makes you feel understood by a friend?', 'ఒక స్నేహితుడు మిమ్మల్ని అర్థం చేసుకున్నాడని ఏది అనిపింపజేస్తుంది?'],
    ['Do you prefer frequent little check-ins or longer catch-ups?', 'తరచుగా చిన్న మాటలు ఇష్టమా లేక ఎక్కువసేపు మాట్లాడుకోవడం ఇష్టమా?'],
    ['What is a thoughtful way to welcome someone new?', 'కొత్త వారిని ఆత్మీయంగా ఆహ్వానించే మంచి మార్గం ఏది?'],
    ['Would you rather share an activity or a deep conversation?', 'కలిసి ఒక పని చేయడం ఇష్టమా లేక లోతైన సంభాషణ ఇష్టమా?'],
    ['How do you show a friend you are there for them?', 'స్నేహితుడికి మీరు అండగా ఉన్నారని ఎలా చూపిస్తారు?'],
    ['What makes it easy to trust someone over time?', 'కాలక్రమేణా ఎవరినైనా నమ్మడం ఏది సులభం చేస్తుంది?'],
    ['What is something fun you would plan for a friend group?', 'స్నేహితుల బృందం కోసం మీరు ప్లాన్ చేసే సరదా విషయం ఏది?'],
    ['What quality do you value most in a long-term friendship?', 'దీర్ఘకాలిక స్నేహంలో మీరు అత్యంత విలువ ఇచ్చే గుణం ఏది?'],
  ]],
  [{ en: 'Teamwork', te: 'బృంద కార్యం' }, [
    ['In a group project, what role do you naturally take?', 'గ్రూప్ ప్రాజెక్ట్‌లో మీరు సహజంగా ఏ పాత్ర పోషిస్తారు?'],
    ['What makes collaboration feel fair to everyone?', 'సహకారం అందరికీ న్యాయంగా అనిపించేలా చేసేది ఏది?'],
    ['Would you rather brainstorm freely or agree on a clear plan first?', 'స్వేచ్ఛగా ఆలోచనలు పంచుకోవాలా లేక ముందుగా స్పష్టమైన ప్రణాళికకు అంగీకరించాలా?'],
    ['How do you handle different opinions in a team?', 'బృందంలో భిన్న అభిప్రాయాలను మీరు ఎలా నిర్వహిస్తారు?'],
    ['What small habit helps a group work well together?', 'ఒక బృందం బాగా కలిసి పనిచేయడానికి సహాయపడే చిన్న అలవాటు ఏది?'],
    ['Would you lead a task, support someone else, or switch roles?', 'ఒక పనికి నాయకత్వం వహిస్తారా, ఇతరులకు మద్దతు ఇస్తారా, లేక పాత్రలు మార్చుకుంటారా?'],
    ['How should a team celebrate finishing something together?', 'కలిసి ఏదైనా పూర్తి చేసినప్పుడు బృందం ఎలా జరుపుకోవాలి?'],
    ['What do you hope teammates can count on you for?', 'సహచరులు మీపై ఏ విషయంలో నమ్మకం ఉంచాలని మీరు ఆశిస్తున్నారు?'],
  ]],
]

const kinds = ['choice', 'yesno', 'either', 'open', 'scenario', 'quick']
let nextId = 1
export const questionBank = questionGroups.flatMap(([category, prompts]) => prompts.map(([en, te]) => {
  const id = `q${String(nextId++).padStart(2, '0')}`
  const kind = kinds[(nextId - 2) % kinds.length]
  return { id, category: category.en, categoryLabel: category, prompt: en, promptLabel: { en, te }, kind }
}))

const starterOverrides = {
  q01: { kind: 'open' },
  q02: { kind: 'yesno' },
  q03: {
    kind: 'either',
    options: [
      { value: 'Future possibilities', en: 'Future possibilities', te: 'భవిష్యత్ అవకాశాలు' },
      { value: 'Past memories', en: 'Past memories', te: 'గత జ్ఞాపకాలు' },
    ],
  },
  q04: { kind: 'open' },
  q05: {
    kind: 'either',
    options: [
      { value: 'Think out loud', en: 'Think out loud', te: 'బయటకు మాట్లాడి' },
      { value: 'Quiet thinking', en: 'Quiet thinking', te: 'నిశ్శబ్ద ఆలోచన' },
    ],
  },
  q06: { kind: 'open' },
}
questionBank.forEach(question => {
  if (starterOverrides[question.id]) Object.assign(question, starterOverrides[question.id])
})

export const questionById = Object.fromEntries(questionBank.map(question => [question.id, question]))

export const answerOptions = {
  choice: [
    { value: 'Usually', en: 'Usually', te: 'సాధారణంగా' },
    { value: 'Sometimes', en: 'Sometimes', te: 'కొన్నిసార్లు' },
    { value: 'Rarely', en: 'Rarely', te: 'అరుదుగా' },
  ],
  yesno: [
    { value: 'Yes', en: 'Yes', te: 'అవును' },
    { value: 'No', en: 'No', te: 'కాదు' },
  ],
  either: [
    { value: 'Instinct', en: 'Instinct', te: 'అంతర్బుద్ధి' },
    { value: 'A little more thought', en: 'A little more thought', te: 'కొంచెం ఎక్కువ ఆలోచన' },
  ],
  scenario: [
    { value: 'Explore first', en: 'Explore first', te: 'ముందుగా అన్వేషించు' },
    { value: 'Ask for input', en: 'Ask for input', te: 'సలహా అడుగు' },
    { value: 'Plan a response', en: 'Plan a response', te: 'ప్రణాళిక వేయి' },
  ],
  quick: [
    { value: 'The mountains', en: 'The mountains', te: 'కొండలు' },
    { value: 'The city', en: 'The city', te: 'నగరం' },
    { value: 'By the water', en: 'By the water', te: 'నీటి తీరం' },
  ],
}

export const interestCatalog = [
  { id: 'Live music', en: 'Live music', te: 'లైవ్ సంగీతం' },
  { id: 'Design', en: 'Design', te: 'డిజైన్' },
  { id: 'Hiking', en: 'Hiking', te: 'హైకింగ్' },
  { id: 'Indie games', en: 'Indie games', te: 'ఇండీ గేమ్స్' },
  { id: 'Space', en: 'Space', te: 'అంతరిక్షం' },
  { id: 'Photography', en: 'Photography', te: 'ఫోటోగ్రఫీ' },
  { id: 'Cooking', en: 'Cooking', te: 'వంట' },
  { id: 'Books', en: 'Books', te: 'పుస్తకాలు' },
  { id: 'Sports', en: 'Sports', te: 'క్రీడలు' },
  { id: 'Film', en: 'Film', te: 'సినిమాలు' },
  { id: 'Nature', en: 'Nature', te: 'ప్రకృతి' },
  { id: 'Technology', en: 'Technology', te: 'సాంకేతికత' },
  { id: 'Art', en: 'Art', te: 'కళ' },
  { id: 'Travel', en: 'Travel', te: 'ప్రయాణం' },
  { id: 'Board games', en: 'Board games', te: 'బోర్డ్ గేమ్స్' },
  { id: 'Learning', en: 'Learning', te: 'నేర్చుకోవడం' },
  { id: 'Animals', en: 'Animals', te: 'జంతువులు' },
  { id: 'Dance', en: 'Dance', te: 'నృత్యం' },
  { id: 'Theatre', en: 'Theatre', te: 'నాటకరంగం' },
  { id: 'Coffee', en: 'Coffee', te: 'కాఫీ' },
]

export const interestById = Object.fromEntries(interestCatalog.map(item => [item.id, item]))
const interestTeluguToId = Object.fromEntries(interestCatalog.map(item => [item.te, item.id]))

export function normalizeInterestId(value) {
  if (interestById[value]) return value
  return interestTeluguToId[value] || value
}

export function getInterestLabel(value, lang = 'te') {
  const id = normalizeInterestId(value)
  const item = interestById[id]
  if (!item) return value
  return lang === 'te' ? item.te : item.en
}

export function getOptionLabel(option, lang = 'te') {
  if (typeof option === 'string') return option
  return lang === 'te' ? option.te : option.en
}
