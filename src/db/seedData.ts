export const SEED_CATEGORIES = [
  {
    slug: 'geography',
    name: 'Geography',
    description:
      'Important locations, physical features, rivers, mountains, lakes, seas, borders, and map-based current affairs.',
    sortOrder: 1,
  },
  {
    slug: 'economy',
    name: 'Economy',
    description:
      'RBI monetary policy, banking, Union Budget, taxation, GDP, inflation, employment, schemes, and global macroeconomics.',
    sortOrder: 2,
  },
  {
    slug: 'science-tech',
    name: 'Science & Technology',
    description:
      'Space technology (ISRO), AI & emerging technologies, semiconductors, quantum computing, biotechnology, and defence R&D.',
    sortOrder: 3,
  },
  {
    slug: 'polity',
    name: 'Polity',
    description:
      'Constitutional developments, Parliament, Supreme Court rulings, bills, acts, governance policies, and Fundamental Rights.',
    sortOrder: 4,
  },
  {
    slug: 'history',
    name: 'History',
    description:
      'Historical places, personalities, UNESCO World Heritage Sites, freedom struggle, and ancient-to-modern linkages.',
    sortOrder: 5,
  },
  {
    slug: 'environment',
    name: 'Environment',
    description:
      'Climate change, biodiversity, National Parks, Wildlife Sanctuaries, Ramsar wetlands, and international conventions.',
    sortOrder: 6,
  },
  {
    slug: 'defence',
    name: 'Defence',
    description:
      'Indigenous defence tech, military exercises, missiles, ISRO & space, defence agreements, and strategic operations.',
    sortOrder: 7,
  },
] as const;

export const SEED_SOURCES = [
  {
    name: 'Press Information Bureau (PIB)',
    sourceType: 'PIB',
    url: 'https://pib.gov.in',
    reliabilityNote: 'Official nodal agency of the Government of India for policy & cabinet releases.',
    isActive: true,
  },
  {
    name: 'Government of India Official Portal',
    sourceType: 'Government',
    url: 'https://www.india.gov.in',
    reliabilityNote: 'Verified statutory notifications, acts, ministries, and India Yearbook data.',
    isActive: true,
  },
  {
    name: 'IAS Classroom with Prof. S. P. Goyal',
    sourceType: 'Prof. S. P. Goyal',
    url: 'https://www.youtube.com/@IASClassroomwithProfSPGoyal',
    reliabilityNote: 'Exam-oriented conceptual current affairs and question-framing insights.',
    isActive: true,
  },
  {
    name: 'ThinkFit Educational Research',
    sourceType: 'ThinkFit',
    url: 'https://www.youtube.com/@IASClassroomwithProfSPGoyal',
    reliabilityNote: 'Structured revision frameworks, memory mnemonics, and multi-exam analysis.',
    isActive: true,
  },
  {
    name: 'Reserve Bank of India (RBI)',
    sourceType: 'Government',
    url: 'https://www.rbi.org.in',
    reliabilityNote: 'Primary central bank source for MPC policy, banking regulation, and financial stability.',
    isActive: true,
  },
] as const;

export const SEED_ARTICLES = [
  {
    slug: 'rbi-flexible-inflation-targeting-and-liquidity-framework-2026',
    title: 'RBI Monetary Policy Framework: Repo Rate, Liquidity & Growth-Inflation Balance',
    categorySlug: 'economy',
    publishedDate: '2026-12-08',
    status: 'published',
    sourceName: 'Reserve Bank of India (RBI)',
    sourceUrl: 'https://www.rbi.org.in',
    isVerified: true,
    summaryJson: {
      what: 'The Monetary Policy Committee (MPC) reviewed the policy repo rate, liquidity adjustment facility (LAF) corridor, and Consumer Price Index (CPI) inflation trajectory.',
      where: 'Mumbai (Reserve Bank of India Central Office)',
      when: 'December 2026 Bi-Monthly Monetary Policy Review',
      why: 'Balances price stability (4% ± 2% CPI target) with sustainable domestic credit growth amid global commodity and currency volatility.',
      authority: 'Reserve Bank of India & Statutory Monetary Policy Committee (Section 45ZB, RBI Act 1934)',
    },
    easyExplanation:
      'Think of the RBI as the traffic controller for money in India. When prices of food and daily goods rise too fast (inflation), the RBI makes borrowing costlier for commercial banks by raising or holding the Repo Rate. When growth slows down and inflation is low, lowering the Repo Rate makes loans cheaper for businesses and homebuyers. The Standing Deposit Facility (SDF) acts as the floor of the interest corridor without needing government collateral, while the Marginal Standing Facility (MSF) acts as the ceiling for overnight bank borrowing.',
    deepExplanation:
      'India adopted Flexible Inflation Targeting (FIT) in 2016 by amending the Reserve Bank of India Act, 1934 (inserting Section 45ZA to 45ZO). Under this statutory architecture, the Central Government sets the inflation target once every five years in consultation with the RBI—currently 4% CPI (Combined) with an upper tolerance limit of 6% and lower tolerance limit of 2%. Failure to maintain inflation within 2%–6% for three consecutive quarters constitutes a breach, requiring the RBI to submit a formal report to the Central Government detailing causes, remedial actions, and estimated timelines. The six-member MPC comprises three RBI officials (Governor as ex-officio Chairperson with a casting vote, Deputy Governor in charge of monetary policy, and one officer nominated by the Central Board) and three external members appointed by the Central Government for a four-year non-renewable term. Transmission occurs through the LAF corridor: SDF (floor, Repo - 25 bps), Policy Repo Rate (benchmark), and MSF / Bank Rate (ceiling, Repo + 25 bps).',
    importantFactsJson: {
      dates: ['2016: RBI Act 1934 amended for Statutory MPC', '2021–2026: Current 4% ± 2% FIT target review cycle'],
      locations: ['Mumbai (RBI Headquarters)'],
      organizations: ['Reserve Bank of India (RBI)', 'Monetary Policy Committee (MPC)', 'Ministry of Finance'],
      constitutionalArticles: ['RBI Act 1934 (Sections 45ZA–45ZO)', 'Seventh Schedule, Union List Entry 38 (Reserve Bank of India)'],
      numbers: ['6 MPC Members (3 RBI + 3 Govt)', '4% ± 2% CPI Target Band', '3 consecutive quarters = target breach threshold'],
      reportsAndIndexes: ['RBI Monetary Policy Report (Bi-annual)', 'CPI Combined (NSO, MoSPI)', 'Financial Stability Report'],
      schemes: ['Standing Deposit Facility (SDF, 2022)', 'Unified Lending Interface (ULI)', 'Digital Rupee (CBDC e₹)'],
    },
    diagramDataJson: {
      diagramType: 'table',
      title: 'RBI Liquidity Adjustment Facility (LAF) Corridor & Instruments',
      subtitle: 'How overnight money-market rates remain anchored around the Policy Repo Rate',
      nodes: [
        { step: 'Ceiling', label: 'MSF & Bank Rate', detail: 'Repo + 25 bps · Emergency overnight borrowing against SLR securities' },
        { step: 'Anchor', label: 'Policy Repo Rate', detail: 'Benchmark rate decided by 6-member MPC majority vote' },
        { step: 'Floor', label: 'Standing Deposit Facility (SDF)', detail: 'Repo - 25 bps · Collateral-free liquidity absorption tool' },
      ],
      tableHeaders: ['Instrument', 'Position vs Repo', 'Collateral Required?', 'Primary Role'],
      tableRows: [
        ['MSF (Marginal Standing Facility)', 'Repo + 25 bps (Ceiling)', 'Yes (into SLR quota)', 'Emergency overnight bank liquidity'],
        ['Policy Repo Rate', 'Benchmark Rate', 'Yes (G-Secs)', 'Signals monetary policy stance'],
        ['SDF (Standing Deposit Facility)', 'Repo - 25 bps (Floor)', 'No (Collateral-free)', 'Absorbs excess banking liquidity'],
      ],
    },
    learningTricksJson: [
      {
        title: 'LAF Corridor Order (Top to Bottom)',
        mnemonic: 'M-R-S = "Most Rates Stay" (MSF > Repo > SDF)',
        explanation: 'MSF sits at the top (+0.25%), Repo is in the middle, and SDF sits at the floor (-0.25%).',
      },
      {
        title: 'MPC Breach Rule',
        mnemonic: '3-2-6 Rule',
        explanation: '3 consecutive quarters outside the 2%–6% CPI band triggers a mandatory RBI accountability report to the Government.',
      },
    ],
    examConnection:
      'UPSC Prelims GS-1 (Indian Economy: Banking & Monetary Policy), UPSC Mains GS-3 (Inclusive Growth & Financial Institutions), CDS/CAPF/BPSC (Statutory basis of MPC & CPI vs WPI distinction).',
    quickRevisionJson: [
      'MPC is statutory under Section 45ZB of the RBI Act, 1934 (not a constitutional body).',
      'RBI Governor is ex-officio Chairperson and holds a second/casting vote during a tie.',
      'External MPC members serve 4 years and are NOT eligible for re-appointment.',
      'CPI (Combined) published by NSO (MoSPI) is the nominal anchor—not WPI.',
      'SDF replaced Fixed Reverse Repo as the effective floor of the LAF corridor in 2022.',
    ],
  },
  {
    slug: 'constitutional-delimitation-parliament-powers-and-judicial-review-2026',
    title: 'Parliamentary Delimitation, Constitutional Freeze & Scope of Judicial Review',
    categorySlug: 'polity',
    publishedDate: '2026-12-07',
    status: 'published',
    sourceName: 'Government of India Official Portal',
    sourceUrl: 'https://www.india.gov.in',
    isVerified: true,
    summaryJson: {
      what: 'Policy and constitutional discussions around parliamentary seat allocation, the 2026 Census-linked delimitation freeze, and judicial boundaries under Articles 82 and 329.',
      where: 'New Delhi (Parliament & Supreme Court of India)',
      when: 'December 2026 Constitutional Policy Discourse',
      why: 'Directly affects federal representation between high-population northern states and population-stabilizing southern states, alongside women’s reservation implementation.',
      authority: 'Parliament of India, Delimitation Commission of India, and Supreme Court of India',
    },
    easyExplanation:
      'Delimitation simply means redrawing the boundaries of Lok Sabha and State Assembly constituencies so that every MP or MLA represents roughly the same number of citizens. Because some Indian states controlled population growth faster than others, India froze the total number of Lok Sabha seats per state using the 1971 Census until the first Census taken after 2026. Once that Census is published, Parliament can form a Delimitation Commission, whose orders have the force of law and cannot normally be challenged in any court.',
    deepExplanation:
      'Article 82 mandates readjustment of Lok Sabha constituencies after every Census by an authority determined by Parliament, while Article 170(3) governs State Legislative Assemblies. Through the 42nd Constitutional Amendment (1976), total seats and state-wise allocation were frozen at the 1971 Census until 2000; the 84th Constitutional Amendment (2001) extended the state-wise seat freeze until the first Census after 2026, while the 87th Amendment (2003) permitted internal boundary rationalization within states based on the 2001 Census without altering total state seats. Under Article 329(a), the validity of any law relating to the delimitation of constituencies or allotment of seats shall not be called in question in any court—though the Supreme Court has clarified that constitutional challenges to arbitrary executive action or violation of Basic Structure principles remain distinct from routine electoral interference. The 106th Constitutional Amendment (Nari Shakti Vandan Adhiniyam, 2023) links 33% reservation for women in Lok Sabha and State Assemblies to a post-enactment Census and subsequent delimitation exercise.',
    importantFactsJson: {
      dates: ['1976: 42nd Amendment froze seats at 1971 Census', '2001: 84th Amendment extended freeze post-2026', '2023: 106th Amendment (Women’s Reservation)'],
      locations: ['New Delhi (Parliament of India)'],
      organizations: ['Delimitation Commission of India', 'Election Commission of India', 'Office of the Registrar General & Census Commissioner'],
      constitutionalArticles: ['Article 82 (Lok Sabha Readjustment)', 'Article 170 (State Assemblies)', 'Article 329(a) (Bar to Court Interference)', 'Article 330 & 332 (SC/ST Seat Reservation)'],
      numbers: ['4 Delimitation Commissions constituted so far (1952, 1963, 1973, 2002)', '543 elected Lok Sabha seats', '33% reservation under 106th Amendment'],
      reportsAndIndexes: ['Census of India Population Data', 'Delimitation Act, 2002'],
      schemes: ['Nari Shakti Vandan Adhiniyam (106th Amendment Act, 2023)'],
    },
    diagramDataJson: {
      diagramType: 'timeline',
      title: 'Evolution of Constitutional Delimitation & Seat Freeze in India',
      subtitle: 'Key Amendments and Delimitation Commissions from 1952 to Post-2026',
      nodes: [
        { step: '1952–1973', label: 'First 3 Commissions', detail: 'Seats adjusted after 1951, 1961, and 1971 Censuses' },
        { step: '1976', label: '42nd Amendment', detail: 'Froze state-wise seat allocation at 1971 Census level until 2000' },
        { step: '2001–2003', label: '84th & 87th Amendments', detail: 'Extended seat freeze post-2026; internal borders redrawn using 2001 Census' },
        { step: '2023+', label: '106th Amendment', detail: 'Links 33% Women’s Reservation to next Census + Delimitation exercise' },
      ],
    },
    learningTricksJson: [
      {
        title: 'Four Delimitation Years',
        mnemonic: '52 - 63 - 73 - 02',
        explanation: 'India constituted Delimitation Commissions exactly 4 times: under Acts of 1952, 1962 (set up 1963), 1972 (set up 1973), and 2002.',
      },
      {
        title: 'Amendment Trio',
        mnemonic: '42 Froze · 84 Extended · 87 Adjusted 2001',
        explanation: '42nd froze seats (1971 base), 84th extended freeze post-2026, 87th switched internal boundaries to 2001 Census.',
      },
    ],
    examConnection:
      'UPSC Prelims GS-1 (Polity: Parliament & Constitutional Amendments), Mains GS-2 (Federalism & Representation of People Act), CAPF/CDS/BPSC.',
    quickRevisionJson: [
      'Delimitation Commission orders have the force of law and cannot be challenged in court (Article 329A/329(a)).',
      'Composed of a retired Supreme Court Judge (Chair), Chief Election Commissioner (or nominee), and State Election Commissioner.',
      'Even Parliament cannot modify a final Delimitation Commission order once published in the Gazette.',
      '106th Amendment reserves 1/3rd seats for women in Lok Sabha, State Assemblies, and Delhi Assembly (including within SC/ST quotas).',
    ],
  },
  {
    slug: 'indus-river-basin-glacial-monitoring-and-transboundary-geography-2026',
    title: 'Himalayan Glaciers, Indus River System & Strategic Transboundary Basins',
    categorySlug: 'geography',
    publishedDate: '2026-12-06',
    status: 'published',
    sourceName: 'Press Information Bureau (PIB)',
    sourceUrl: 'https://pib.gov.in',
    isVerified: true,
    summaryJson: {
      what: 'Integrated cryosphere and hydrological monitoring across upper Indus tributaries, glacial lake outburst flood (GLOF) early-warning stations, and western river basins.',
      where: 'Ladakh, Jammu & Kashmir, Himachal Pradesh, and Punjab (Upper Indus Basin)',
      when: 'December 2026 Cryosphere & River Basin Assessment',
      why: 'Glacial retreat and erratic western disturbances heighten GLOF hazards and water-security sensitivity across northern India and transboundary river treaties.',
      authority: 'Ministry of Jal Shakti, National Disaster Management Authority (NDMA), and Central Water Commission (CWC)',
    },
    easyExplanation:
      'Six major rivers make up the Indus River System: Indus, Jhelum, Chenab, Ravi, Beas, and Sutlej. Under the 1960 Indus Waters Treaty, India got full rights over the three Eastern Rivers (Ravi, Beas, Sutlej), while Pakistan got primary use of the three Western Rivers (Indus, Jhelum, Chenab)—though India can still build run-of-the-river hydro projects on them. Meanwhile, warming in the Himalayas melts glaciers faster, creating unstable mountain lakes that can burst suddenly (GLOFs).',
    deepExplanation:
      'The Indus originates near Bokhar Chu glacier in the Kailash Range (Tibet, known as Singi Khamban), enters India in Ladakh (Demchok), flows between the Ladakh and Zanskar ranges, cuts a deep gorge near Bunji/Nanga Parbat, and enters Pakistan. Key tributaries have distinct geomorphic origins: Jhelum rises from Verinag spring (Pir Panjal foothills) and flows through Wular Lake; Chenab (largest tributary of Indus by volume) forms by the confluence of Chandra and Bhaga near Keylong (Tandi) in Himachal Pradesh; Ravi and Beas originate near Rohtang Pass (Kullu hills); Sutlej is an antecedent river originating from Rakas Tal near Lake Mansarovar and entering India via Shipki La pass. Under the 1960 Indus Waters Treaty (brokered by the World Bank), Article III restricts consumptive storage on Western Rivers while permitting specified run-of-the-river hydroelectric generation and agricultural use. Climate-induced glacial retreat in the Karakoram-Himalayan arc increases supraglacial lake formation, making real-time telemetry across moraine-dammed lakes vital.',
    importantFactsJson: {
      dates: ['19 September 1960: Indus Waters Treaty signed in Karachi', '2026: NDMA National GLOF Risk Mitigation Programme expansion'],
      locations: ['Bokhar Chu (Tibet)', 'Shipki La Pass (Himachal)', 'Wular Lake (J&K)', 'Tandi Confluence (Lahaul-Spiti)'],
      organizations: ['Central Water Commission (CWC)', 'NDMA', 'Permanent Indus Commission', 'Wadia Institute of Himalayan Geology'],
      constitutionalArticles: ['Article 262 (Inter-State River Water Disputes)', 'Seventh Schedule Union List Entry 56'],
      numbers: ['3 Eastern Rivers (India): Ravi, Beas, Sutlej', '3 Western Rivers (Pakistan): Indus, Jhelum, Chenab'],
      reportsAndIndexes: ['CWC Glacial Lake Atlas of Himalayan River Basins', 'ICIMOD Hindu Kush Himalaya Assessment'],
      schemes: ['National Hydrology Project', 'National GLOF Risk Mitigation Programme'],
    },
    diagramDataJson: {
      diagramType: 'table',
      title: 'Indus River System: Origins, Tributary Order (North to South) & Treaty Rights',
      subtitle: 'Essential UPSC Prelims & CDS Geography Map Matrix',
      nodes: [
        { step: 'North -> South', label: 'I - J - C - R - B - S', detail: 'Indus, Jhelum, Chenab, Ravi, Beas, Sutlej order from North to South' },
      ],
      tableHeaders: ['River', 'Origin', 'Key Pass / Lake', '1960 Treaty Allocation'],
      tableRows: [
        ['Indus', 'Bokhar Chu (Kailash Range, Tibet)', 'Flows between Ladakh & Zanskar', 'Western River (Pakistan)'],
        ['Jhelum', 'Verinag Spring (Pir Panjal)', 'Flows through Wular Lake', 'Western River (Pakistan)'],
        ['Chenab', 'Chandra + Bhaga at Tandi (HP)', 'Largest Indus tributary', 'Western River (Pakistan)'],
        ['Ravi', 'Kullu Hills near Rohtang Pass', 'Flows between Pir Panjal & Dhauladhar', 'Eastern River (India)'],
        ['Beas', 'Beas Kund near Rohtang Pass', 'Entirely within India (meets Sutlej at Harike)', 'Eastern River (India)'],
        ['Sutlej', 'Rakas Tal near Mansarovar (Tibet)', 'Enters India via Shipki La', 'Eastern River (India)'],
      ],
    },
    learningTricksJson: [
      {
        title: 'North-to-South Order of Indus System',
        mnemonic: 'I Just Came Right Back Soon',
        explanation: 'Indus → Jhelum → Chenab → Ravi → Beas → Sutlej (strictly North to South across the Himalayas/Punjab plains).',
      },
      {
        title: 'Only River Flowing Entirely Inside India',
        mnemonic: 'Beas = Bharat-only',
        explanation: 'Beas originates at Beas Kund (HP) and merges with Sutlej at Harike Wetland (Punjab) without crossing into Pakistan.',
      },
    ],
    examConnection:
      'UPSC Prelims GS-1 (Indian Geography: Drainage Systems & Passes — repeatedly tested in 2021, 2023, 2024), CDS, CAPF, AFCAT, BPSC.',
    quickRevisionJson: [
      'Indus and Sutlej are antecedent rivers originating in Tibet (outside India).',
      'Beas is the ONLY river of the Indus system that lies completely within Indian territory.',
      'Chenab is formed by Chandra and Bhaga streams at Tandi and joins Sutlej (forming Panjnad) in Pakistan.',
      'Harike Wetland (Punjab) lies at the confluence of the Beas and Sutlej rivers.',
    ],
  },
  {
    slug: 'indigenous-air-defence-drdo-integrated-missile-and-naval-exercises-2026',
    title: 'Indigenous Integrated Air Defence, Hypersonic Trials & Naval Maritime Security',
    categorySlug: 'defence',
    publishedDate: '2026-12-06',
    status: 'published',
    sourceName: 'Press Information Bureau (PIB)',
    sourceUrl: 'https://pib.gov.in',
    isVerified: true,
    summaryJson: {
      what: 'Advancements in India’s multi-layered air defence shield (Akash-NG, QRSAM, VSHORADS), long-range missile testing, and multinational maritime interoperability.',
      where: 'Integrated Test Range (ITR) Chandipur, Odisha & Indian Ocean Region',
      when: 'December 2026 Defence & Strategic Review',
      why: 'Strengthens Aatmanirbhar Bharat in defence manufacturing and deters aerial, ballistic, and drone threats across land and maritime domains.',
      authority: 'Defence Research and Development Organisation (DRDO) & Ministry of Defence',
    },
    easyExplanation:
      'Imagine an umbrella with several protective layers against enemy drones, fighter jets, and missiles. Very Short Range systems (VSHORADS) stop low-flying drones just a few kilometers away; Quick Reaction SAM (QRSAM) protects moving army convoys; Akash-NG intercepts medium-range jets; and Ballistic Missile Defence (BMD) Phase-II intercepts high-altitude missiles. At the same time, India’s Navy conducts regular exercises like Malabar, Varuna, and Milan to keep sea lanes safe.',
    deepExplanation:
      'India’s Integrated Guided Missile Development Programme (IGMDP), conceptualized by Dr. A. P. J. Abdul Kalam in 1983 and completed in 2008, laid the foundation for five core systems (Prithvi, Agni, Trishul, Nag, Akash). Building upon IGMDP, DRDO now fields fourth-generation indigenous platforms: Akash-NG (Next Generation) features an indigenous Active Electronically Scanned Array (AESA) RF seeker and dual-pulse solid rocket motor with ~70 km intercept range; VSHORADS is a man-portable infrared-homing system developed by Research Centre Imarat (RCI); Astra Mk-II/Mk-III provides Beyond Visual Range Air-to-Air Missile (BVRAAM) capability; and Long-Range Hypersonic Missile tests demonstrate Mach 5+ maneuvering flight. On the strategic triad front, INS Arihant and INS Arighaat operationalize India’s credible minimum deterrence under its No-First-Use nuclear doctrine, complemented by K-15 Sagarika and K-4 submarine-launched ballistic missiles (SLBMs).',
    importantFactsJson: {
      dates: ['1983–2008: Integrated Guided Missile Development Programme (IGMDP)', '2024–2026: INS Arighaat commissioning & long-range hypersonic flight trials'],
      locations: ['ITR Chandipur & APJ Abdul Kalam Island (Odisha)', 'Visakhapatnam (Eastern Naval Command)'],
      organizations: ['DRDO', 'Bharat Dynamics Limited (BDL)', 'HAL', 'Defence Acquisition Council (DAC)'],
      constitutionalArticles: ['Seventh Schedule Union List Entry 1 & 2 (Defence of India, Armed Forces)'],
      numbers: ['5 IGMDP Missiles (PATNA)', 'Mach 5+ Hypersonic threshold', '74% FDI automatic route in Defence (100% Govt route)'],
      reportsAndIndexes: ['SIPRI Trends in International Arms Transfers', 'Positive Indigenisation Lists (MoD)'],
      schemes: ['iDEX (Innovations for Defence Excellence)', 'SRIJAN Indigenisation Portal', 'Make-I & Make-II Procedures'],
    },
    diagramDataJson: {
      diagramType: 'comparison',
      title: 'India’s Multi-Layered Air Defence & Strategic Missile Architecture',
      subtitle: 'Range, Guidance, and Role comparison for CDS, AFCAT, CAPF & UPSC Prelims',
      nodes: [
        { step: 'Layer 1', label: 'VSHORADS', detail: 'Up to 6 km · Man-portable IR homing against low-flying drones & helicopters' },
        { step: 'Layer 2', label: 'QRSAM & Akash-NG', detail: '25–70 km · Mobile canisterized SAMs with indigenous RF seekers' },
        { step: 'Layer 3', label: 'BMD Phase-I & II', detail: 'Exo & Endo-atmospheric interceptors (PAD/AAD, AD-1/AD-2) against ballistic missiles' },
      ],
      tableHeaders: ['System', 'Type', 'Propulsion / Speed', 'Key Feature'],
      tableRows: [
        ['BrahMos', 'Supersonic Cruise Missile', 'Ramjet · Mach 2.8–3.0', 'India–Russia JV (Fire-and-forget)'],
        ['Astra Mk-II', 'BVRAAM (Air-to-Air)', 'Solid · >100 km', 'Indigenous AESA seeker'],
        ['Nag / Helina (Dhruvastra)', 'Anti-Tank Guided Missile', 'Fire-and-forget IIR', 'Top-attack capability'],
        ['Agni-V', 'ICBM (>5,000 km)', '3-stage Solid', 'MIRV (Multiple Independently Targetable Re-entry Vehicles)'],
      ],
    },
    learningTricksJson: [
      {
        title: '5 Original IGMDP Missiles',
        mnemonic: 'P-A-T-N-A',
        explanation: 'Prithvi (Surface-to-Surface), Agni (Ballistic), Trishul (Short-range SAM), Nag (Anti-Tank), Akash (Medium-range SAM).',
      },
      {
        title: 'Key Bilateral Indian Exercises',
        mnemonic: 'V-G-S = France · M-Y = Japan/US · I = Russia',
        explanation: 'Varuna (Navy), Garuda (Air), Shakti (Army) with France; Malabar (Quad) & Yudh Abhyas (US); Indra (Russia).',
      },
    ],
    examConnection:
      'CDS & AFCAT (Defence Exercises, Missiles, Fighter Platforms — high-weightage), CAPF & UPSC Prelims GS-1 (Science & Defence Tech), Mains GS-3 (Indigenisation of Technology).',
    quickRevisionJson: [
      'BrahMos is a two-stage supersonic cruise missile (solid booster + liquid ramjet) jointly built with Russia.',
      'Agni-V demonstrated MIRV technology (Mission Divyastra), carrying multiple warheads to independent targets.',
      'Project 75 builds Kalvari-class (Scorpene) diesel-electric submarines at Mazagon Dock Shipbuilders (MDL).',
      'Defence Acquisition Council (DAC) is chaired by the Union Defence Minister.',
    ],
  },
  {
    slug: 'ramsar-wetlands-mangrove-mishti-and-biodiversity-conservation-2026',
    title: 'Ramsar Wetlands, MISHTI Mangrove Initiative & Wildlife Corridor Governance',
    categorySlug: 'environment',
    publishedDate: '2026-12-05',
    status: 'published',
    sourceName: 'Press Information Bureau (PIB)',
    sourceUrl: 'https://pib.gov.in',
    isVerified: true,
    summaryJson: {
      what: 'Expansion of India’s Ramsar Wetland network, coastal mangrove restoration under MISHTI, and statutory protection of eco-sensitive wildlife corridors.',
      where: 'Coastal & Inland Wetlands across Tamil Nadu, Odisha, Rajasthan, Manipur, and Gujarat',
      when: 'December 2026 Biodiversity & Wetland Conservation Update',
      why: 'Wetlands and mangroves serve as natural blue-carbon sinks, cyclone buffers, and migratory bird flyways (Central Asian Flyway).',
      authority: 'Ministry of Environment, Forest and Climate Change (MoEFCC) & National Wetland Committee',
    },
    easyExplanation:
      'Wetlands act like Earth’s kidneys and sponges—they filter dirty water, recharge groundwater, and absorb floods. The Ramsar Convention (signed in Iran in 1971) recognizes wetlands of international importance. India has the largest network of Ramsar sites in Asia. If a Ramsar site faces severe ecological damage, it is placed on the Montreux Record—like Keoladeo National Park and Loktak Lake. Meanwhile, the MISHTI scheme restores coastal mangrove forests that protect shorelines from cyclones.',
    deepExplanation:
      'Adopted on 2 February 1971 in Ramsar (Iran) and entering into force in 1975, the Convention on Wetlands promotes "wise use" of all wetlands. In India, wetlands are regulated under the Wetlands (Conservation and Management) Rules, 2017 notified under the Environment (Protection) Act, 1986—replacing the 2010 rules and decentralizing management to State/UT Wetland Authorities while excluding paddy fields, human-made aquaculture ponds, and salt pans from the statutory definition. The Montreux Record is a register of Ramsar sites facing ecological change due to technological developments, pollution, or human interference: currently Keoladeo National Park (Rajasthan) and Loktak Lake (Manipur, famous for floating biomass "phumdis" and Sangai brow-antlered deer) are listed, whereas Chilika Lake (Odisha) was removed in 2002 after successful restoration. Complementing inland wetlands, MISHTI (Mangrove Initiative for Shoreline Habitats & Tangible Incomes) converges CAMPA and MGNREGS funds to restore mangrove blue-carbon ecosystems across coastal states.',
    importantFactsJson: {
      dates: ['2 February 1971: Ramsar Convention adopted (World Wetlands Day)', '2017: Wetlands Conservation & Management Rules', '2023–2028: MISHTI Mangrove Initiative'],
      locations: ['Keoladeo NP (Rajasthan)', 'Loktak Lake (Manipur)', 'Chilika Lake (Odisha)', 'Sundarbans (West Bengal)'],
      organizations: ['MoEFCC', 'Wetlands International', 'Bombay Natural History Society (BNHS)', 'National Biodiversity Authority (NBA)'],
      constitutionalArticles: ['Article 48A (DPSP: Protect Environment)', 'Article 51A(g) (Fundamental Duty: Protect Forests, Lakes, Rivers, Wildlife)'],
      numbers: ['370+ km² target under MISHTI', '2 sites currently on Montreux Record in India (Keoladeo & Loktak)'],
      reportsAndIndexes: ['India State of Forest Report (ISFR — FSI)', 'Living Planet Report (WWF)', 'IUCN Red List'],
      schemes: ['MISHTI (Mangrove Initiative)', 'Amrit Dharohar Scheme', 'National Plan for Conservation of Aquatic Eco-systems (NPCA)'],
    },
    diagramDataJson: {
      diagramType: 'cycle',
      title: 'Wetland Ecosystem Services & Statutory Protection Architecture',
      subtitle: 'How ecological functions, national laws, and international conventions interlock',
      nodes: [
        { step: '1. Ecological Role', label: 'Blue Carbon & Filtration', detail: 'Sequester carbon in anaerobic peat/mangrove soils and filter heavy metals' },
        { step: '2. National Law', label: 'EPA 1986 & 2017 Rules', detail: 'State Wetland Authorities regulate encroachment and industrial discharge' },
        { step: '3. Global Tag', label: 'Ramsar & Montreux Record', detail: 'International recognition for wise use; Montreux flags threatened sites' },
        { step: '4. Restoration', label: 'Amrit Dharohar & MISHTI', detail: 'Community eco-tourism and shoreline mangrove plantation' },
      ],
    },
    learningTricksJson: [
      {
        title: 'India’s Montreux Record Sites',
        mnemonic: 'Keo-Lok IN · Chilika OUT',
        explanation: 'Keoladeo (Rajasthan) and Loktak (Manipur) remain IN the Montreux Record; Chilika (Odisha) was taken OUT in 2002.',
      },
      {
        title: 'Environment Constitutional Pair',
        mnemonic: '48A for State · 51A(g) for Citizen',
        explanation: '42nd Amendment (1976) added Article 48A (State duty) and Article 51A(g) (Citizen fundamental duty) together.',
      },
    ],
    examConnection:
      'UPSC Prelims GS-1 (Environment & Ecology — Ramsar & Montreux tested in 2022, 2024, 2025), Mains GS-3 (Conservation & EIA), BPSC, CDS, CAPF.',
    quickRevisionJson: [
      'Ramsar Convention is the ONLY global treaty devoted to a single ecosystem type (wetlands) and is NOT a UN treaty.',
      'Wetlands Rules 2017 were framed under the Environment (Protection) Act, 1986 (not the Wildlife Protection Act, 1972).',
      'Amrit Dharohar focuses on optimal use of Ramsar sites over 3 years via local community participation.',
      'Loktak Lake is famous for floating "phumdis" and Keibul Lamjao National Park (world’s only floating national park).',
    ],
  },
  {
    slug: 'unesco-world-heritage-maratha-military-landscapes-and-chola-legacy-2026',
    title: 'UNESCO Heritage Preservation, Charaideo Moidams & Maratha Military Landscapes',
    categorySlug: 'history',
    publishedDate: '2026-12-04',
    status: 'published',
    sourceName: 'IAS Classroom with Prof. S. P. Goyal',
    sourceUrl: 'https://www.youtube.com/@IASClassroomwithProfSPGoyal',
    isVerified: true,
    summaryJson: {
      what: 'Cultural conservation and historical significance of India’s recent UNESCO World Heritage properties—including Assam’s Moidams of the Ahom Dynasty and Maratha hill-and-sea forts.',
      where: 'Charaideo (Assam) & Sahyadri–Konkan Forts (Maharashtra & Tamil Nadu)',
      when: 'December 2026 Cultural Heritage & Archaeology Focus',
      why: 'Connects regional medieval architectural traditions (Ahom funerary mounds, Maratha fortification science) with UPSC Art & Culture syllabus.',
      authority: 'Archaeological Survey of India (ASI), Ministry of Culture, and UNESCO World Heritage Committee',
    },
    easyExplanation:
      'UNESCO World Heritage Sites recognize places of "Outstanding Universal Value." Recently, the Moidams of Charaideo in Assam—hemispherical burial mounds built by the Tai-Ahom kings for 600 years—became Northeast India’s first cultural World Heritage Site. Similarly, the Maratha Military Landscapes showcase how Chhatrapati Shivaji Maharaj used both steep hill forts (like Raigad and Pratapgad) and sea forts (like Sindhudurg and Vijaydurg) for asymmetric guerrilla warfare.',
    deepExplanation:
      'India’s UNESCO World Heritage portfolio spans Cultural, Natural, and Mixed (Khangchendzonga National Park, Sikkim) sites. Inscribed in 2024 (43rd site for India), the Moidams of the Ahom Dynasty at Charaideo (established by Sukaphaa in 1253 CE at the foothills of the Patkai Ranges) represent royal earthen vaulted chambers enclosed by octagonal boundary walls ("Garh"), blending Tai-Ahom funerary traditions with local Assamese materials. Meanwhile, the Maratha Military Landscapes (spanning 12 forts including Salher, Shivneri, Lohagad, Raigad, Rajgad, Pratapgad, Suvarnadurg, Panhala, Vijaydurg, Sindhudurg, and Gingee) demonstrate 17th–19th century terrain-adapted fortification integrating coastal naval power with Western Ghats hill ridges ("Giri Durg" and "Jal Durg" as classified in classical Arthashastra and Shilpa Shastra treatises).',
    importantFactsJson: {
      dates: ['1228–1826 CE: Ahom Kingdom in Assam', '1674 CE: Coronation of Chhatrapati Shivaji Maharaj at Raigad', '2024: Moidams inscribed as 43rd UNESCO Site of India'],
      locations: ['Charaideo (Eastern Assam)', 'Raigad & Sindhudurg (Maharashtra)', 'Gingee Fort (Tamil Nadu)'],
      organizations: ['Archaeological Survey of India (ASI)', 'UNESCO World Heritage Committee', 'ICOMOS'],
      constitutionalArticles: ['Article 49 (DPSP: Protection of Monuments and Places of National Importance)', 'Seventh Schedule Concurrent/Union Entries on Ancient Monuments'],
      numbers: ['43+ UNESCO World Heritage Sites in India', '12 forts in Maratha Military Landscapes nomination', '1 Mixed UNESCO Site (Khangchendzonga)'],
      reportsAndIndexes: ['UNESCO World Heritage List', 'ASI Monument Conservation Reports'],
      schemes: ['PRASHAD Scheme', 'Adopt a Heritage 2.0 Programme', 'National Mission on Monuments and Antiquities'],
    },
    diagramDataJson: {
      diagramType: 'comparison',
      title: 'Classification of Medieval Indian Fortification & Heritage Traditions',
      subtitle: 'Linking Classical Shilpa Shastra Categories with Living Historical Sites',
      nodes: [
        { step: 'Hill Forts', label: 'Giri Durg', detail: 'Raigad, Shivneri, Pratapgad, Gingee — steep basalt ridges controlling passes' },
        { step: 'Sea / Island Forts', label: 'Jal Durg', detail: 'Sindhudurg, Suvarnadurg, Vijaydurg — naval defence along Konkan coast' },
        { step: 'Funerary Architecture', label: 'Ahom Moidams', detail: 'Charaideo vaulted earthen mounds with octagonal brick walls' },
      ],
    },
    learningTricksJson: [
      {
        title: 'India’s Recent UNESCO Sites Sequence (40–43)',
        mnemonic: 'D-R-S-H-M (Dholavira → Ramappa → Santiniketan → Hoysalas → Moidams)',
        explanation: '39th Ramappa (2021), 40th Dholavira (2021), 41st Santiniketan (2023), 42nd Sacred Ensembles of Hoysalas (2023), 43rd Moidams (2024).',
      },
    ],
    examConnection:
      'UPSC Prelims GS-1 (Indian Heritage & Culture — UNESCO sites & regional dynasties), Mains GS-1 (Indian Architecture), BPSC, CDS, AFCAT.',
    quickRevisionJson: [
      'Khangchendzonga National Park (Sikkim) is India’s ONLY Mixed World Heritage Site.',
      'Charaideo Moidams (Assam) are the first Cultural UNESCO site from Northeast India (Kaziranga & Manas are Natural).',
      'Ancient Monuments and Archaeological Sites and Remains (AMASR) Act was enacted in 1958.',
      'Article 49 directs the State to protect every monument or place of artistic or historic interest.',
    ],
  },
];

export const SEED_PYQS = [
  {
    examName: 'UPSC',
    year: 2023,
    subject: 'Environment',
    topic: 'Green Hydrogen & Decarbonization',
    questionText:
      'Consider the following heavy industries: 1. Fertilizer plants  2. Oil refineries  3. Steel plants. Green hydrogen is expected to play a significant role in decarbonizing how many of the above industries?',
    statementsJson: [],
    optionsJson: ['Only one', 'Only two', 'All three', 'None'],
    correctIndex: 2,
    explanation:
      'Verified UPSC Prelims 2023 GS-1 (Q99): Green hydrogen replaces grey hydrogen in ammonia synthesis (fertilizers) and hydrocracking (oil refineries), and acts as a clean reducing agent in Direct Reduced Iron (steel plants).',
    isRepeated: true,
    repeatedYearsJson: [2023, 2025],
    verifiedSource: 'UPSC Prelims 2023 GS Paper I (Set A)',
  },
  {
    examName: 'UPSC',
    year: 2023,
    subject: 'Polity',
    topic: 'G-20 & Digital Public Infrastructure',
    questionText: 'Consider the following statements about G-20:',
    statementsJson: [
      '1. The G-20 group was originally established as a platform for the Finance Ministers and Central Bank Governors to discuss the international economic and financial issues.',
      '2. Digital public infrastructure is one of India’s G-20 priorities.',
    ],
    optionsJson: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    correctIndex: 2,
    explanation:
      'Verified UPSC Prelims 2023 GS-1 (Q100): G-20 began in 1999 as a Finance Ministers & Central Bank Governors forum before upgrading to Leaders’ Summits in 2008. Digital Public Infrastructure (DPI) was a flagship priority of India’s 2023 G-20 Presidency.',
    isRepeated: false,
    repeatedYearsJson: [],
    verifiedSource: 'UPSC Prelims 2023 GS Paper I (Set A)',
  },
  {
    examName: 'UPSC',
    year: 2023,
    subject: 'Geography',
    topic: 'Conflict Regions in News',
    questionText: 'Consider the following pairs (Area of conflict mentioned in news — Country where it is located):',
    statementsJson: [
      '1. Donbas — Syria',
      '2. Kachin — Ethiopia',
      '3. Tigray — North Yemen',
    ],
    optionsJson: ['Only one', 'Only two', 'All three', 'None'],
    correctIndex: 3,
    explanation:
      'Verified UPSC Prelims 2023 GS-1 (Q97): None of the pairs match correctly. Donbas is in eastern Ukraine, Kachin is in northern Myanmar, and Tigray is in northern Ethiopia.',
    isRepeated: true,
    repeatedYearsJson: [2022, 2023, 2024],
    verifiedSource: 'UPSC Prelims 2023 GS Paper I (Set A)',
  },
  {
    examName: 'UPSC',
    year: 2022,
    subject: 'Economy',
    topic: 'RBI Price Stability Mandate',
    questionText:
      'In India, which one of the following is responsible for maintaining price stability by controlling inflation?',
    statementsJson: [],
    optionsJson: [
      'Department of Consumer Affairs',
      'Expenditure Management Commission',
      'Financial Stability and Development Council',
      'Reserve Bank of India',
    ],
    correctIndex: 3,
    explanation:
      'Verified UPSC Prelims 2022 GS-1: Under the amended RBI Act, 1934, the Reserve Bank of India (operating through the MPC) is legally mandated to maintain price stability while keeping in mind the objective of growth.',
    isRepeated: true,
    repeatedYearsJson: [2021, 2022, 2025],
    verifiedSource: 'UPSC Prelims 2022 GS Paper I',
  },
  {
    examName: 'UPSC',
    year: 2021,
    subject: 'History',
    topic: 'Indus Valley Water Management',
    questionText:
      'Which one of the following ancient towns is well-known for its elaborate system of water harvesting and management by building a series of dams and channelizing water into connected reservoirs?',
    statementsJson: [],
    optionsJson: ['Dholavira', 'Kalibangan', 'Rakhigarhi', 'Ropar'],
    correctIndex: 0,
    explanation:
      'Verified UPSC Prelims 2021 GS-1: Dholavira (Kutch, Gujarat) is celebrated for its rock-cut reservoirs and multi-dam water conservation network.',
    isRepeated: true,
    repeatedYearsJson: [2021, 2023, 2025],
    verifiedSource: 'UPSC Prelims 2021 GS Paper I',
  },
  {
    examName: 'CDS',
    year: 2024,
    subject: 'Polity',
    topic: 'Money Bill & Speaker Certification',
    questionText:
      'Under Article 110 of the Constitution of India, whose decision is final on the question whether a Bill is a Money Bill or not?',
    statementsJson: [],
    optionsJson: [
      'President of India',
      'Speaker of the Lok Sabha',
      'Chairman of the Rajya Sabha',
      'Union Finance Minister',
    ],
    correctIndex: 1,
    explanation:
      'Verified CDS Examination PYQ: Under Article 110(3), if any question arises whether a Bill is a Money Bill or not, the decision of the Speaker of the House of the People (Lok Sabha) thereon shall be final.',
    isRepeated: true,
    repeatedYearsJson: [2021, 2024],
    verifiedSource: 'UPSC CDS Examination Official Paper',
  },
  {
    examName: 'CAPF',
    year: 2024,
    subject: 'Geography',
    topic: 'Himalayan Passes & River Entry',
    questionText:
      'Through which one of the following mountain passes does the Sutlej River enter India from Tibet?',
    statementsJson: [],
    optionsJson: ['Nathu La', 'Shipki La', 'Zoji La', 'Bomdi La'],
    correctIndex: 1,
    explanation:
      'Verified CAPF (AC) PYQ: The Sutlej River originates near Rakas Tal in Tibet and enters Himachal Pradesh (India) through the Shipki La pass.',
    isRepeated: true,
    repeatedYearsJson: [2022, 2024],
    verifiedSource: 'UPSC CAPF (AC) Official Paper',
  },
  {
    examName: 'AFCAT',
    year: 2024,
    subject: 'Defence',
    topic: 'Joint Military Exercises',
    questionText:
      'Which of the following pairs of bilateral defence exercises and partner nations of India is correctly matched?',
    statementsJson: [],
    optionsJson: [
      'Exercise Varuna — France',
      'Exercise Garuda Shakti — Japan',
      'Exercise Dharma Guardian — United Kingdom',
      'Exercise Malabar — Russia',
    ],
    correctIndex: 0,
    explanation:
      'Verified AFCAT PYQ: Exercise Varuna is the bilateral naval exercise between India and France. Garuda Shakti is with Indonesia, Dharma Guardian is with Japan, and Malabar involves India, US, Japan, and Australia.',
    isRepeated: true,
    repeatedYearsJson: [2023, 2024, 2025],
    verifiedSource: 'IAF AFCAT Official Memory-Verified Bank',
  },
  {
    examName: 'BPSC',
    year: 2024,
    subject: 'History',
    topic: 'Bihar & Ancient Buddhist Councils',
    questionText:
      'Where was the Third Buddhist Council convened under the patronage of Emperor Ashoka?',
    statementsJson: [],
    optionsJson: ['Rajagriha', 'Vaishali', 'Pataliputra', 'Kundalavana'],
    correctIndex: 2,
    explanation:
      'Verified BPSC Prelims PYQ: The Third Buddhist Council was held at Pataliputra (modern Patna) around 250 BCE under Emperor Ashoka and presided over by Moggaliputta Tissa.',
    isRepeated: true,
    repeatedYearsJson: [2021, 2023, 2024],
    verifiedSource: 'BPSC Combined Competitive Prelims Paper',
  },
];

export const SEED_QUESTIONS = [
  {
    articleSlug: 'rbi-flexible-inflation-targeting-and-liquidity-framework-2026',
    examTarget: 'UPSC',
    questionFormat: 'statement',
    difficulty: 'Hard',
    subject: 'Economy',
    questionText:
      'Consider the following statements regarding the Standing Deposit Facility (SDF) and the Monetary Policy Committee (MPC) in India:',
    statementsJson: [
      '1. Unlike the Fixed Reverse Repo, the Standing Deposit Facility allows the RBI to absorb surplus liquidity without providing government securities as collateral.',
      '2. External members of the MPC are appointed for a four-year term and are eligible for re-appointment for one additional term.',
      '3. The RBI Governor exercises a casting vote in the MPC only in the event of an equality of votes.',
    ],
    optionsJson: ['1 and 2 only', '1 and 3 only', '2 and 3 only', '1, 2 and 3'],
    correctIndex: 1,
    explanation:
      'Statements 1 and 3 are correct. SDF (introduced in April 2022) absorbs liquidity without collateral and forms the floor of the LAF corridor. Statement 2 is incorrect because under Section 45ZD of the RBI Act, 1934, external MPC members hold office for four years and are NOT eligible for re-appointment.',
    wrongOptionsAnalysis:
      'Option A & D wrongly treat external MPC members as re-appointable; Option C misses Statement 1 (collateral-free nature of SDF).',
    modelAnswer: '',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: RBI liquidity instruments (SDF vs Reverse Repo) and MPC statutory rules remain top-priority themes ahead of the 2026–27 FIT framework review.',
    status: 'published',
  },
  {
    articleSlug: 'constitutional-delimitation-parliament-powers-and-judicial-review-2026',
    examTarget: 'UPSC',
    questionFormat: 'assertion_reason',
    difficulty: 'Hard',
    subject: 'Polity',
    questionText:
      'Consider the following Assertion (A) and Reason (R) regarding Parliamentary Delimitation in India:',
    statementsJson: [
      'Assertion (A): The 84th Constitutional Amendment Act, 2001 froze the total number of Lok Sabha seats allocated to each State until the first Census taken after 2026.',
      'Reason (R): The freeze was enacted to ensure that States achieving faster population stabilization are not penalized by a reduction in their parliamentary representation.',
    ],
    optionsJson: [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is NOT the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    correctIndex: 0,
    explanation:
      'Both A and R are true, and R correctly explains A. Extending the 1971 Census freeze via the 84th Amendment (2001) was explicitly designed as a federal incentive so states implementing family planning and population stabilization would not lose Lok Sabha seats.',
    wrongOptionsAnalysis:
      'Options B, C, and D fail to connect the demographic policy rationale directly behind the 42nd and 84th Amendments.',
    modelAnswer: '',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: With 2026 marking the end of the constitutional freeze window, Articles 82, 170, and the 106th Amendment are prime UPSC & State PCS targets.',
    status: 'published',
  },
  {
    articleSlug: 'indus-river-basin-glacial-monitoring-and-transboundary-geography-2026',
    examTarget: 'CDS',
    questionFormat: 'mcq',
    difficulty: 'Medium',
    subject: 'Geography',
    questionText:
      'Which one of the following rivers of the Indus system originates in India, flows entirely within Indian territory, and joins the Sutlej River at Harike?',
    statementsJson: [],
    optionsJson: ['Jhelum', 'Chenab', 'Ravi', 'Beas'],
    correctIndex: 3,
    explanation:
      'The Beas River originates at Beas Kund near Rohtang Pass in Himachal Pradesh and merges with the Sutlej at Harike in Punjab, never entering Pakistan.',
    wrongOptionsAnalysis:
      'Jhelum, Chenab, and Ravi all cross the international border into Pakistan before merging into the Indus drainage.',
    modelAnswer: '',
    isExpected: false,
    relevanceLevel: 'Medium',
    expectedReason: '',
    status: 'published',
  },
  {
    articleSlug: 'indigenous-air-defence-drdo-integrated-missile-and-naval-exercises-2026',
    examTarget: 'AFCAT',
    questionFormat: 'match',
    difficulty: 'Medium',
    subject: 'Defence',
    questionText: 'Match the following Indian indigenous defence systems with their primary operational category:',
    statementsJson: [
      'A. VSHORADS — 1. Beyond Visual Range Air-to-Air Missile',
      'B. Astra Mk-II — 2. Man-Portable Surface-to-Air Missile',
      'C. Helina (Dhruvastra) — 3. Supersonic Cruise Missile',
      'D. BrahMos — 4. Helicopter-Launched Anti-Tank Guided Missile',
    ],
    optionsJson: [
      'A-2, B-1, C-4, D-3',
      'A-1, B-2, C-4, D-3',
      'A-2, B-4, C-1, D-3',
      'A-3, B-1, C-4, D-2',
    ],
    correctIndex: 0,
    explanation:
      'VSHORADS is a man-portable SAM (2), Astra Mk-II is a BVRAAM (1), Helina/Dhruvastra is an anti-tank missile launched from ALH Dhruv/Prachand (4), and BrahMos is a supersonic cruise missile (3).',
    wrongOptionsAnalysis:
      'All other combinations misalign Astra (air-to-air) or BrahMos (cruise missile).',
    modelAnswer: '',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: Defence indigenisation platforms appear regularly in AFCAT, CDS, and CAPF.',
    status: 'published',
  },
  {
    articleSlug: 'ramsar-wetlands-mangrove-mishti-and-biodiversity-conservation-2026',
    examTarget: 'CAPF',
    questionFormat: 'mcq',
    difficulty: 'Medium',
    subject: 'Environment',
    questionText:
      'Under which of the following Acts were the Wetlands (Conservation and Management) Rules, 2017 notified by the Central Government?',
    statementsJson: [],
    optionsJson: [
      'Wildlife (Protection) Act, 1972',
      'Environment (Protection) Act, 1986',
      'Biological Diversity Act, 2002',
      'Water (Prevention and Control of Pollution) Act, 1974',
    ],
    correctIndex: 1,
    explanation:
      'The Wetlands (Conservation and Management) Rules, 2017 were notified under the umbrella Environment (Protection) Act, 1986.',
    wrongOptionsAnalysis:
      'Wildlife Act 1972 governs National Parks/Sanctuaries; Biological Diversity Act 2002 governs NBA/BMCs; Water Act 1974 governs CPCB/SPCB pollution boards.',
    modelAnswer: '',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: Statutory parent Acts of environmental rules are frequently tested in CAPF and UPSC Prelims.',
    status: 'published',
  },
  {
    articleSlug: 'unesco-world-heritage-maratha-military-landscapes-and-chola-legacy-2026',
    examTarget: 'BPSC',
    questionFormat: 'mcq',
    difficulty: 'Easy',
    subject: 'History',
    questionText:
      'Which of the following sites in India holds the distinction of being the country’s only "Mixed" (both Cultural and Natural) UNESCO World Heritage Site?',
    statementsJson: [],
    optionsJson: [
      'Sundarbans National Park',
      'Khangchendzonga National Park',
      'Nanda Devi and Valley of Flowers',
      'Western Ghats',
    ],
    correctIndex: 1,
    explanation:
      'Khangchendzonga National Park in Sikkim was inscribed in 2016 as India’s first and only Mixed UNESCO World Heritage Site.',
    wrongOptionsAnalysis:
      'Sundarbans, Nanda Devi, and Western Ghats are categorized strictly under Natural World Heritage Sites.',
    modelAnswer: '',
    isExpected: false,
    relevanceLevel: 'Medium',
    expectedReason: '',
    status: 'published',
  },
  {
    articleSlug: 'rbi-flexible-inflation-targeting-and-liquidity-framework-2026',
    examTarget: 'Normal',
    questionFormat: 'descriptive',
    difficulty: 'Medium',
    subject: 'Economy',
    questionText:
      'Explain the main objective of the Monetary Policy Committee (MPC) and how the Standing Deposit Facility (SDF) helps the RBI manage liquidity without collateral.',
    statementsJson: [],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Conceptual Overview: The MPC maintains CPI inflation within 4% ± 2% while supporting growth, and SDF lets RBI absorb surplus bank cash overnight without pledging G-Secs.',
    wrongOptionsAnalysis: '',
    modelAnswer:
      '1. Objective of MPC: Created in 2016 under Section 45ZB of the RBI Act, 1934, the 6-member MPC anchors inflation expectations using a 4% (±2%) CPI target.\n2. Role of SDF: Introduced in 2022 at 25 bps below the Repo Rate, the Standing Deposit Facility allows commercial banks to park excess overnight funds with the RBI without requiring the RBI to pledge government securities as collateral—freeing up G-Sec collateral and strengthening liquidity absorption.',
    isExpected: false,
    relevanceLevel: 'Medium',
    expectedReason: '',
    status: 'published',
  },
];

export const SEED_MOCK_TESTS = [
  {
    title: 'Daily 10-Question Current Affairs Quiz',
    testType: 'daily_10',
    examTarget: 'UPSC',
    subject: 'All Subjects',
    durationMinutes: 12,
    isPublished: true,
  },
  {
    title: 'Daily 25-Question GS & Current Affairs Mega Test',
    testType: 'daily_25',
    examTarget: 'UPSC',
    subject: 'All Subjects',
    durationMinutes: 30,
    isPublished: true,
  },
  {
    title: 'Economy & Polity Combined Prelims Sectional Test',
    testType: 'subject',
    examTarget: 'UPSC',
    subject: 'Economy',
    durationMinutes: 20,
    isPublished: true,
  },
  {
    title: 'Defence, Geography & Environment — CDS / CAPF / AFCAT Drill',
    testType: 'current_affairs',
    examTarget: 'CDS',
    subject: 'Defence',
    durationMinutes: 20,
    isPublished: true,
  },
  {
    title: 'Full-Length Competitive Exam Readiness Mock (UPSC / BPSC)',
    testType: 'full_length',
    examTarget: 'BPSC',
    subject: 'All Subjects',
    durationMinutes: 45,
    isPublished: true,
  },
  {
    title: 'Verified PYQ Practice Test (2021–2025)',
    testType: 'pyq',
    examTarget: 'UPSC',
    subject: 'All Subjects',
    durationMinutes: 25,
    isPublished: true,
  },
];

export const SEED_SCIENCE_TECH_ARTICLES = [
  {
    slug: 'india-ai-mission-semiconductor-and-quantum-computing-2026',
    title: 'IndiaAI Mission, Semiconductor Fabrication & National Quantum Mission Architecture',
    categorySlug: 'science-tech',
    publishedDate: '2026-12-08',
    status: 'published',
    sourceName: 'Press Information Bureau (PIB)',
    sourceUrl: 'https://pib.gov.in',
    isVerified: true,
    summaryJson: {
      what: 'Accelerated expansion of India’s sovereign compute GPU infrastructure under the IndiaAI Mission alongside India Semiconductor Mission fabrication units and National Quantum Mission hubs.',
      where: 'New Delhi, Dholera & Sanand (Gujarat), Morigaon (Assam), and Bengaluru/IISc Hubs',
      when: 'December 2026 Science & Emerging Technology Review',
      why: 'Reduces strategic import dependence for AI compute chips, builds domestic silicon supply chains, and secures post-quantum communications.',
      authority: 'Ministry of Electronics and Information Technology (MeitY) & Department of Science and Technology (DST)',
    },
    easyExplanation:
      'Think of modern digital technology as having three layers: the brain (AI models), the muscle (semiconductor chips), and the ultra-fast shield (quantum computing & encryption). IndiaAI builds shared high-speed GPU computers so Indian startups and universities can train AI models in Indian languages without paying high foreign cloud fees. Meanwhile, the India Semiconductor Mission funds chip plants in Gujarat and Assam, and the National Quantum Mission builds ultra-secure quantum computers and satellite encryption.',
    deepExplanation:
      'India’s deep-tech strategy integrates sovereign compute, hardware silicon, and next-generation quantum physics. Under the IndiaAI Mission (₹10,371.92 crore outlay), seven pillars anchor India’s AI ecosystem: IndiaAI Compute Capacity (10,000+ GPUs via PPP), IndiaAI Innovation Centre (indigenous foundational models), AIKosh Datasets Platform, Application Development, FutureSkills, Startup Financing, and Safe & Trusted AI governance. Complementing software compute, the India Semiconductor Mission (ISM, ₹76,000 crore Semicon India programme) supports wafer fabrication (Dholera) and ATMP/OSAT chip assembly (Sanand, Morigaon). Parallelly, the National Quantum Mission (NQM, 2023–2031, ₹6,003.65 crore under DST) targets 50–1,000 physical qubits in 8 years across four Thematic Hubs (T-Hubs): Quantum Computing (IISc Bengaluru), Quantum Communication (IIT Madras + C-DOT), Quantum Sensing & Metrology (IIT Bombay), and Quantum Materials & Devices (IIT Delhi).',
    deepInsightsJson: {
      background:
        'Historically, India excelled in chip design (nearly 20% of global semiconductor design engineers) but lacked commercial wafer fabrication (fabs) and sovereign GPU clusters, leaving supply chains vulnerable during global disruptions.',
      workingMechanism:
        'Classical computers store bits as 0 or 1; quantum computers leverage superposition (qubits holding 0 and 1 simultaneously) and entanglement to solve complex molecular chemistry, optimization, and cryptographic factoring exponentially faster. Semiconductor fabs use extreme ultraviolet (EUV) / DUV photolithography to etch billions of transistors onto ultra-pure silicon wafers.',
      examplesAndApplications:
        'Bhashini multilingual voice AI for farmers and courts, indigenous 28nm–65nm automotive/telecom chips from Dholera, and quantum key distribution (QKD) securing defence and banking networks against future decryption.',
      advantagesAndChallenges:
        'Advantages: Sovereign data security, high-skilled jobs, export competitiveness. Challenges: Ultra-pure water and uninterrupted power demands for fabs, high capital intensity, global talent competition, and algorithmic bias risks in AI.',
      governmentInitiatives:
        'IndiaAI Mission (MeitY), Semicon India Programme & DLI (Design Linked Incentive), National Quantum Mission (DST), and Digital India Act framework.',
      indiaPerspective:
        'India advocates "AI for All" and Digital Public Infrastructure (DPI) openness—balancing innovation with algorithmic accountability rather than over-restrictive bans.',
      conclusion:
        'Synchronizing silicon fabrication, sovereign AI compute, and quantum research positions India as a full-stack technology producer rather than solely a services consumer.',
    },
    prelimsMainsJson: {
      prelimsFocus:
        'Nodal ministries (MeitY vs DST), exact 4 Thematic Hubs of National Quantum Mission, qubit target (50–1,000), and difference between fab and OSAT/ATMP.',
      mainsFocus:
        'GS Paper 3: Indigenization of technology, semiconductor supply-chain resilience, ethical AI regulation, and science-led economic sovereignty.',
      gsPaper: 'GS Paper 3',
    },
    chartDataJson: {
      title: 'Public Outlay Comparison Across Flagship Deep-Tech Missions (₹ Crore)',
      unit: '₹ Cr',
      items: [
        { label: 'Semicon India (ISM)', value: 76000 },
        { label: 'IndiaAI Mission', value: 10372 },
        { label: 'National Quantum Mission', value: 6004 },
        { label: 'BioE3 & R&D Corpus', value: 15000 },
      ],
    },
    relatedTopicsJson: [
      'Digital Public Infrastructure (UPI & Bhashini)',
      'Superconducting vs Photonic Qubits',
      'Critical Minerals for Electronics',
    ],
    importantFactsJson: {
      dates: ['2021: Semicon India Programme launched', '2023–2031: National Quantum Mission tenure', '2024–2026: IndiaAI Mission rollout'],
      locations: ['Dholera & Sanand (Gujarat)', 'Morigaon (Assam)', 'IISc Bengaluru & IIT Madras/Bombay/Delhi'],
      organizations: ['MeitY', 'Department of Science & Technology (DST)', 'India Semiconductor Mission (ISM)', 'C-DOT'],
      constitutionalArticles: ['Article 51A(h) (Fundamental Duty: Develop Scientific Temper)', 'Entry 62 Union List (Scientific & Technical Institutions)'],
      numbers: ['₹76,000 Cr Semicon India outlay', '₹10,371.92 Cr IndiaAI outlay', '₹6,003.65 Cr Quantum Mission (50–1,000 qubits)'],
      reportsAndIndexes: ['Stanford AI Index Report', 'Global Innovation Index (WIPO)'],
      schemes: ['IndiaAI Mission', 'Semicon India Programme', 'National Quantum Mission (NQM)', 'Chips to Startup (C2S)'],
    },
    diagramDataJson: {
      diagramType: 'table',
      title: 'India’s 4 National Quantum Mission Thematic Hubs (T-Hubs)',
      subtitle: 'Host institutions and core domain focus for UPSC Prelims & Mains GS-3',
      nodes: [
        { step: 'Hub 1', label: 'IISc Bengaluru', detail: 'Quantum Computing (50–1,000 physical qubits)' },
        { step: 'Hub 2', label: 'IIT Madras + C-DOT', detail: 'Quantum Communication (2,000 km satellite & terrestrial QKD)' },
        { step: 'Hub 3', label: 'IIT Bombay', detail: 'Quantum Sensing & Metrology (precision magnetometers/atomic clocks)' },
        { step: 'Hub 4', label: 'IIT Delhi', detail: 'Quantum Materials & Devices (superconductors & semiconductors)' },
      ],
      tableHeaders: ['Mission', 'Nodal Ministry', 'Outlay (₹ Cr)', 'Core Target'],
      tableRows: [
        ['Semicon India (ISM)', 'MeitY', '₹76,000 Cr', 'Wafer fabs + ATMP/OSAT units + DLI design startups'],
        ['IndiaAI Mission', 'MeitY', '₹10,371.92 Cr', '10,000+ GPUs compute, AIKosh datasets, safe AI'],
        ['National Quantum Mission', 'DST', '₹6,003.65 Cr', '50–1,000 qubits & 2,000 km Quantum Key Distribution'],
      ],
    },
    learningTricksJson: [
      {
        title: '4 Quantum T-Hubs Cities',
        mnemonic: 'B-M-B-D = "Bring More Bright Discoveries"',
        explanation: 'Bengaluru (Computing), Madras (Communication), Bombay (Sensing), Delhi (Materials).',
      },
    ],
    examConnection:
      'UPSC Prelims GS-1 (Emerging Tech: Qubits, QKD, LLM Compute), UPSC Mains GS-3 (Science & Tech Indigenisation), CDS/CAPF/BPSC.',
    quickRevisionJson: [
      'IndiaAI Mission is under MeitY, whereas National Quantum Mission is under DST (Ministry of Science & Technology).',
      'India is the 6th/7th country globally to launch a dedicated National Quantum Mission.',
      'OSAT/ATMP handles chip packaging and testing; a Foundry/Fab manufactures the raw silicon wafer circuits.',
      'Article 51A(h) calls on every citizen to develop scientific temper, humanism, and the spirit of inquiry.',
    ],
  },
  {
    slug: 'isro-gaganyaan-spadex-docking-and-bioe3-biomanufacturing-2026',
    title: 'ISRO SpaDeX Space Docking, Gaganyaan Human Flight & India’s BioE3 Biotechnology Policy',
    categorySlug: 'science-tech',
    publishedDate: '2026-12-07',
    status: 'published',
    sourceName: 'Press Information Bureau (PIB)',
    sourceUrl: 'https://pib.gov.in',
    isVerified: true,
    summaryJson: {
      what: 'ISRO’s orbital rendezvous/docking milestones (SpaDeX), human-rating preparations for Gaganyaan & Bharatiya Antariksh Station, alongside DBT’s BioE3 Policy for high-performance biomanufacturing.',
      where: 'Satish Dhawan Space Centre (Sriharikota) & Biotechnology Research Clusters',
      when: 'December 2026 Space & Biotechnology Milestone Brief',
      why: 'Positions India among elite spacefaring nations capable of autonomous orbital docking and accelerates circular bio-economy manufacturing.',
      authority: 'ISRO (Department of Space) & Department of Biotechnology (DBT)',
    },
    easyExplanation:
      'Space docking (SpaDeX) is like two fast-moving trains gently locking together in orbit 470 km above Earth so astronauts, fuel, and equipment can pass safely between them. Mastering docking is essential to build India’s own space station (Bharatiya Antariksh Station by 2035) and bring lunar samples back (Chandrayaan-4). On Earth, India’s BioE3 policy uses engineered microbes and enzymes instead of polluting petroleum to make bio-plastics, medicines, and climate-resilient crops.',
    deepExplanation:
      'Autonomous orbital rendezvous and docking (SpaDeX — Space Docking Experiment) launched via PSLV places two spacecraft (Chaser and Target) in a 470 km circular orbit, executing millimeter-precision laser rangefinder alignment and power transfer. This technology forms the prerequisite for Chandrayaan-4 sample return, Gaganyaan crewed missions (LVM3 human-rated launch vehicle with Crew Escape System and Environmental Control & Life Support System — ECLSS), and the five-module Bharatiya Antariksh Station (BAS). Simultaneously, the BioE3 (Biotechnology for Economy, Environment and Employment) Policy steered by DBT targets 6 thematic verticals: bio-based chemicals & enzymes, functional/smart proteins, precision biotherapeutics (mRNA, cell & gene therapy), climate-resilient agriculture, carbon capture & utilization, and futuristic marine/space biotechnology.',
    deepInsightsJson: {
      background:
        'Following the Chandrayaan-3 lunar south-pole landing and Aditya-L1 solar observatory success, India shifted from standalone satellite launches toward reusable orbital infrastructure and private NewSpace participation via IN-SPACe.',
      workingMechanism:
        'SpaDeX uses an androgynous low-impact docking mechanism guided by S-band RF links, star sensors, and corner-cube retroreflectors. BioE3 establishes Biofoundries where synthetic biology (CRISPR/metabolic engineering) programs yeast or algae in bioreactors to convert agricultural waste or CO2 into industrial chemicals.',
      examplesAndApplications:
        'SpaDeX enables refueling satellites in orbit to double operational life; BioE3 enables mRNA vaccines, biodegradable packaging polymers, and low-carbon aviation bio-fuels.',
      advantagesAndChallenges:
        'Advantages: High-value bio-economy growth ($300B target by 2030) and commercial space launch revenue. Challenges: Debris mitigation in LEO, high bioreactor scale-up cost, and biosafety regulation.',
      governmentInitiatives:
        'Indian Space Policy 2023, IN-SPACe & NSIL, ₹1,000 Cr Venture Capital Fund for Space, and BioE3 Policy (2024–2030).',
      indiaPerspective:
        'India leverages frugal space engineering (GSLV/LVM3/PSLV + SSLV) and low-cost biopharma manufacturing ("Pharmacy of the World") to serve the Global South.',
      conclusion:
        'Space docking autonomy and synthetic biomanufacturing represent the twin engines of India’s 2047 Viksit Bharat scientific roadmap.',
    },
    prelimsMainsJson: {
      prelimsFocus:
        'PSLV vs GSLV vs LVM3 stages (solid, liquid Vikas, cryogenic CE-20), SpaDeX orbit altitude, IN-SPACe vs NSIL roles, and 6 verticals of BioE3.',
      mainsFocus:
        'GS Paper 3: Achievements of Indians in Science & Technology, Space commercialization, and Biotechnology for green growth.',
      gsPaper: 'GS Paper 3',
    },
    chartDataJson: {
      title: 'ISRO Launch Vehicle Payload Capacity to Low Earth Orbit (Tonnes)',
      unit: 't',
      items: [
        { label: 'SSLV', value: 0.5 },
        { label: 'PSLV-XL', value: 3.8 },
        { label: 'GSLV Mk-II', value: 6.0 },
        { label: 'LVM3 (Gaganyaan)', value: 10.0 },
      ],
    },
    relatedTopicsJson: [
      'Aditya-L1 Lagrange Point L1',
      'CRISPR-Cas9 Gene Editing & CAR-T Cell Therapy',
      'NewSpace India Limited (NSIL) vs IN-SPACe',
    ],
    importantFactsJson: {
      dates: ['2023: Indian Space Policy notified', '2024–2026: SpaDeX & BioE3 rollout', '2035: Target for Bharatiya Antariksh Station (BAS)'],
      locations: ['Sriharikota (SDSC SHAR, Andhra Pradesh)', 'Kulasekarapattinam (New SSLV Spaceport, Tamil Nadu)'],
      organizations: ['ISRO', 'IN-SPACe', 'NSIL', 'Department of Biotechnology (DBT)', 'BIRAC'],
      constitutionalArticles: ['Article 51A(h) (Scientific Temper)', 'Outer Space Treaty 1967 (India is signatory)'],
      numbers: ['4th nation globally to achieve space docking (after US, Russia, China)', '470 km circular orbit for SpaDeX', '6 BioE3 thematic sectors'],
      reportsAndIndexes: ['India BioEconomy Report (BIRAC)', 'Space Economy Report'],
      schemes: ['Gaganyaan Programme', 'BioE3 Policy', 'Next Generation Launch Vehicle (NGLV — Soorya)'],
    },
    diagramDataJson: {
      diagramType: 'timeline',
      title: 'ISRO’s Human Spaceflight & Orbital Infrastructure Roadmap',
      subtitle: 'Step-by-step progression from orbital docking to permanent space station',
      nodes: [
        { step: 'Stage 1', label: 'SpaDeX Docking', detail: 'Autonomous Chaser-Target rendezvous, capture & power transfer in LEO' },
        { step: 'Stage 2', label: 'Gaganyaan (LVM3)', detail: 'Uncrewed Vyommitra flight followed by 3-day crewed 400 km orbit mission' },
        { step: 'Stage 3', label: 'Chandrayaan-4', detail: 'Modular lunar landing, ascent & Earth sample-return using docking tech' },
        { step: 'Stage 4', label: 'Bharatiya Antariksh Station', detail: 'First Indian orbital station module (2028) & full assembly (2035)' },
      ],
    },
    learningTricksJson: [
      {
        title: 'ISRO Cryogenic Stage Rockets',
        mnemonic: 'PSLV = No Cryo · GSLV & LVM3 = Cryo Top',
        explanation: 'PSLV has 4 stages (S-L-S-L, NO cryogenic); GSLV Mk-II & LVM3 have 3 stages with Liquid Oxygen + Liquid Hydrogen cryogenic upper stage.',
      },
      {
        title: 'BioE3 Three Es',
        mnemonic: 'Economy · Environment · Employment',
        explanation: 'Biotechnology for Economy, Environment and Employment.',
      },
    ],
    examConnection:
      'UPSC Prelims GS-1 (Science & Tech: Space Rockets, Cryogenic fuels, Biotechnology), Mains GS-3, CDS, AFCAT, CAPF, BPSC.',
    quickRevisionJson: [
      'IN-SPACe is the single-window regulator/promoter for private space entities; NSIL is ISRO’s commercial PSU arm.',
      'India’s second spaceport for SSLV launches is being built at Kulasekarapattinam (Thoothukudi, Tamil Nadu).',
      'PSLV is 4-stage (Solid-Liquid-Solid-Liquid); LVM3 is 3-stage (Solid S200 boosters + Liquid L110 Vikas + Cryogenic C25 CE-20).',
      'BioE3 stands for Biotechnology for Economy, Environment and Employment under DBT.',
    ],
  },
];

export const SEED_EXTRA_PYQS = [
  {
    examName: 'UPSC',
    paperType: 'Mains',
    gsPaper: 'GS3',
    year: 2023,
    subject: 'Science & Technology',
    topic: 'Space Exploration & Chandrayaan-3',
    questionText:
      'What is the main task of India’s third moon mission which could not be achieved in its earlier mission? List the countries that have achieved this task. Introduce the spacecraft in the mission launched and explain the role of the "Virtual Launch Control Centre" at the Vikram Sarabhai Space Centre which contributed to the successful launch from Sriharikota.',
    statementsJson: [],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Verified UPSC Mains 2023 GS-3 Question: Soft landing on the lunar surface (specifically near the South Pole) could not be completed in Chandrayaan-2 (2019). Earlier soft-landing countries were USSR, USA, and China (making India the 4th overall and 1st near the lunar south pole). Spacecraft modules: Propulsion Module, Vikram Lander, and Pragyan Rover.',
    isRepeated: true,
    repeatedYearsJson: [2023, 2024],
    verifiedSource: 'UPSC CSE Mains 2023 GS Paper III (Official Question 13)',
  },
  {
    examName: 'UPSC',
    paperType: 'Mains',
    gsPaper: 'GS2',
    year: 2022,
    subject: 'Polity',
    topic: 'Parliamentary Accountability & Committees',
    questionText:
      'Discuss the role of the Public Accounts Committee in establishing accountability of the government to the people.',
    statementsJson: [],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Verified UPSC Mains 2022 GS-2 Question: The Public Accounts Committee (22 members: 15 Lok Sabha + 7 Rajya Sabha, chaired by an Opposition member by convention since 1967) examines the Comptroller and Auditor General (CAG) audit reports on appropriation and finance accounts to ensure public expenditure matches parliamentary grants.',
    isRepeated: true,
    repeatedYearsJson: [2021, 2022],
    verifiedSource: 'UPSC CSE Mains 2022 GS Paper II',
  },
  {
    examName: 'UPSC',
    paperType: 'Prelims',
    gsPaper: 'Prelims GS',
    year: 2023,
    subject: 'Science & Technology',
    topic: 'Microbial Fuel Cells & Bio-electrochemistry',
    questionText:
      'Microbial fuel cells are considered a source of sustainable energy. Why? 1. They use living organisms as catalysts to generate electricity from certain substrates. 2. They use a variety of inorganic materials as substrates. 3. They can be installed in waste water treatment plants to cleanse water and produce electricity.',
    statementsJson: [],
    optionsJson: ['1 only', '2 and 3 only', '1 and 3 only', '1, 2 and 3'],
    correctIndex: 2,
    explanation:
      'Verified UPSC Prelims 2023 GS-1: Microbial fuel cells use microorganisms (living catalysts) to oxidize organic substrates in wastewater, purifying effluent while generating bio-electricity (Statements 1 and 3 are correct; substrates are organic matter rather than pure inorganic materials).',
    isRepeated: false,
    repeatedYearsJson: [],
    verifiedSource: 'UPSC Prelims 2023 GS Paper I (Set A)',
  },
];

export const SEED_EXTRA_QUESTIONS = [
  {
    articleSlug: 'india-ai-mission-semiconductor-and-quantum-computing-2026',
    examTarget: 'UPSC',
    questionFormat: 'statement',
    cognitiveLevel: 'Exam',
    difficulty: 'Hard',
    subject: 'Science & Technology',
    questionText:
      'With reference to India’s National Quantum Mission (NQM), consider the following statements:',
    statementsJson: [
      '1. The mission is implemented by the Ministry of Electronics and Information Technology (MeitY).',
      '2. It aims to develop intermediate-scale quantum computers with 50 to 1,000 physical qubits over an eight-year period.',
      '3. Four Thematic Hubs (T-Hubs) have been established covering Quantum Computing, Communication, Sensing & Metrology, and Materials.',
    ],
    optionsJson: ['1 and 2 only', '2 and 3 only', '1 and 3 only', '1, 2 and 3'],
    correctIndex: 1,
    explanation:
      'Statements 2 and 3 are correct. Statement 1 is incorrect because the National Quantum Mission is anchored by the Department of Science and Technology (DST), Ministry of Science & Technology—whereas IndiaAI Mission and Semicon India are under MeitY.',
    wrongOptionsAnalysis:
      'Options A, C, and D incorrectly assign the National Quantum Mission to MeitY instead of DST.',
    modelAnswer: '',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: Nodal ministry traps (MeitY vs DST) and Quantum T-Hub details are classic UPSC Prelims Science & Tech questions.',
    status: 'published',
  },
  {
    articleSlug: 'india-ai-mission-semiconductor-and-quantum-computing-2026',
    examTarget: 'UPSC',
    questionFormat: 'mains_gs3',
    cognitiveLevel: 'Analytical',
    difficulty: 'Hard',
    subject: 'Science & Technology',
    questionText:
      'Examine how the IndiaAI Mission and India Semiconductor Mission complement each other in building technological sovereignty. Highlight major infrastructural and regulatory bottlenecks India must address.',
    statementsJson: ['UPSC Mains GS Paper 3 · 15 Marks · 250 Words'],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Mains GS-3 Model Structure: Connect hardware silicon self-reliance (ISM fabs/OSAT) with sovereign GPU compute & datasets (IndiaAI), followed by challenges (power/water intensity, rare-earth dependencies, deepfake governance) and way forward.',
    wrongOptionsAnalysis: '',
    modelAnswer:
      'Introduction: India’s transition from a software-services exporter to a full-stack deep-tech producer hinges on coupling silicon hardware (India Semiconductor Mission, ₹76,000 Cr) with sovereign AI compute (IndiaAI Mission, ₹10,372 Cr).\n\nComplementarity:\n1. Hardware-Compute Synergy: Domestic fabrication & ATMP units reduce supply-chain shocks for AI accelerator packaging and edge IoT devices.\n2. Sovereign Models & DPI: Shared 10,000+ GPU pools and AIKosh datasets allow startups to train multilingual Bhashini-enabled models tailored to Indian agriculture, healthcare, and governance.\n\nBottlenecks:\n- Fab resource intensity: Ultra-pure water, 24x7 zero-fluctuation power, and specialty chemical supply chains.\n- Talent & R&D lag: Need deeper IP ownership beyond back-end design services.\n- AI Governance: Deepfakes, copyright protection, and algorithmic bias.\n\nWay Forward: Operationalize the ₹1 Lakh Crore Anusandhan R&D Corpus, incentivize Design-Linked Incentives (DLI), and implement risk-tiered AI watermarking.',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: Sovereign AI & Semiconductor resilience is a premier UPSC Mains GS-3 & Essay theme.',
    status: 'published',
  },
  {
    articleSlug: 'constitutional-delimitation-parliament-powers-and-judicial-review-2026',
    examTarget: 'UPSC',
    questionFormat: 'mains_gs2',
    cognitiveLevel: 'Analytical',
    difficulty: 'Hard',
    subject: 'Polity',
    questionText:
      'Evaluate the federal tensions surrounding the post-2026 Parliamentary Delimitation exercise in India. Suggest constitutional and institutional mechanisms to balance democratic parity ("one citizen, one vote") with demographic performance.',
    statementsJson: ['UPSC Mains GS Paper 2 · 15 Marks · 250 Words'],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Mains GS-2 Model Structure: Address Article 82 vs 84th Amendment freeze, North-South demographic divergence, Rajya Sabha federal counterweight, and Finance Commission weightage balance.',
    wrongOptionsAnalysis: '',
    modelAnswer:
      'Introduction: Under the 84th Constitutional Amendment (2001), state-wise Lok Sabha seat allocation was frozen at the 1971 Census until the first Census after 2026, creating a constitutional crossroads between population-proportional representation (Article 81) and federal equity.\n\nFederal Concerns:\n1. Representation Penalty: Population-stabilizing states (Kerala, Tamil Nadu, Andhra Pradesh, Karnataka) risk losing relative Lok Sabha vote share.\n2. Asymmetric Fiscal-Political Clout: Reduced parliamentary voice could weaken consensus on GST compensation and Finance Commission devolution.\n\nBalancing Mechanisms:\n- Expand total Lok Sabha strength while guaranteeing a minimum floor protection for existing state seats.\n- Strengthen the Rajya Sabha as a true federal chamber (equal or protected state representation).\n- Empower local bodies (73rd/74th Amendments) and Inter-State Council (Article 263) consensus.',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: 2026 Census-linked delimitation is a central GS-2 federalism topic.',
    status: 'published',
  },
  {
    articleSlug: 'unesco-world-heritage-maratha-military-landscapes-and-chola-legacy-2026',
    examTarget: 'UPSC',
    questionFormat: 'mains_gs1',
    cognitiveLevel: 'Deep',
    difficulty: 'Medium',
    subject: 'History',
    questionText:
      'How do the Maratha Military Landscapes and Assam’s Charaideo Moidams illustrate the adaptation of Indian architecture to regional geography and indigenous traditions?',
    statementsJson: ['UPSC Mains GS Paper 1 · 10 Marks · 150 Words'],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Mains GS-1 Model Structure: Contrast Sahyadri basalt Giri-Durg & Konkan Jal-Durg tactical engineering with Tai-Ahom Charaideo earthen vaulted funerary traditions.',
    wrongOptionsAnalysis: '',
    modelAnswer:
      '1. Maratha Military Landscapes (17th–19th Century): Integrated Western Ghats basalt hill ridges (Raigad, Pratapgad) with Konkan island forts (Sindhudurg, Vijaydurg), utilizing natural cliffs, hidden water cisterns, and tidal reefs for asymmetric defence.\n2. Ahom Moidams of Charaideo (13th–19th Century): Positioned against the Patkai foothills, these hemispherical vaulted mounds enclosed by octagonal brick walls ("Garh") synthesized Tai-Ahom royal burial beliefs with local Assamese lime-surkhi mortar and bamboo/earth engineering.',
    isExpected: false,
    relevanceLevel: 'Medium',
    expectedReason: '',
    status: 'published',
  },
  {
    articleSlug: 'rbi-flexible-inflation-targeting-and-liquidity-framework-2026',
    examTarget: 'UPSC',
    questionFormat: 'mains_gs4',
    cognitiveLevel: 'Analytical',
    difficulty: 'Medium',
    subject: 'Economy',
    questionText:
      'Public institutions such as the Reserve Bank of India rely heavily on credibility, transparency, and independence. Discuss the ethical principles of institutional integrity and conflict-of-interest avoidance in central banking.',
    statementsJson: ['UPSC Mains GS Paper 4 (Ethics) · 10 Marks · 150 Words'],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Mains GS-4 Model Structure: Connect institutional trust, public accountability (3-quarter breach report), and ethical governance (Nolan Principles: Objectivity, Accountability, Openness, Honesty).',
    wrongOptionsAnalysis: '',
    modelAnswer:
      'Core Ethical Dimensions:\n1. Institutional Independence & Objectivity: Monetary policy decisions must remain insulated from short-term electoral cycles so long-term price stability protects vulnerable fixed-income households.\n2. Transparency & Accountability: Publishing MPC minutes and submitting formal breach explanations to Government embodies accountability.\n3. Conflict of Interest Safeguards: Cooling-off rules and strict insider-trading norms preserve public trust in regulatory integrity.',
    isExpected: false,
    relevanceLevel: 'Medium',
    expectedReason: '',
    status: 'published',
  },
  {
    articleSlug: 'india-ai-mission-semiconductor-and-quantum-computing-2026',
    examTarget: 'UPSC',
    questionFormat: 'essay',
    cognitiveLevel: 'Analytical',
    difficulty: 'Hard',
    subject: 'Science & Technology',
    questionText:
      'Technological sovereignty in the 21st century is built not on code alone, but on silicon, energy, and ethical wisdom.',
    statementsJson: ['UPSC Probable Essay Theme · Section B · 125 Marks'],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Essay Outline: Contrast India’s legacy IT software edge with today’s hardware (semiconductors/GPUs), clean energy grids, and constitutional ethics (inclusivity, privacy, scientific temper).',
    wrongOptionsAnalysis: '',
    modelAnswer:
      'Suggested Essay Flow:\n1. Anecdote/Hook: Modern AI data centers and chip fabs depend on physical wafers, rare earths, and clean power.\n2. Software vs Full-Stack Sovereignty: Why India launched ISM, IndiaAI, and National Quantum Mission.\n3. Energy & Resource Dimension: Green hydrogen, critical minerals, and nuclear/solar grids powering compute.\n4. Ethical Wisdom (Gandhian Talisman + Article 51A(h)): Ensuring AI serves farmers via Bhashini without deepening inequality or surveillance.',
    isExpected: true,
    relevanceLevel: 'High',
    expectedReason:
      'Analytical Practice Prediction: Science-society-ethics synthesis is a recurring Section B UPSC Essay pattern.',
    status: 'published',
  },
  {
    articleSlug: 'isro-gaganyaan-spadex-docking-and-bioe3-biomanufacturing-2026',
    examTarget: 'Normal',
    questionFormat: 'descriptive',
    cognitiveLevel: 'Basic',
    difficulty: 'Easy',
    subject: 'Science & Technology',
    questionText:
      'In simple terms, what is space docking (SpaDeX) and why is it necessary before India builds its own space station?',
    statementsJson: ['Normal Understanding Question · Basic Level (Prof. S. P. Goyal Style)'],
    optionsJson: [],
    correctIndex: 0,
    explanation:
      'Basic Concept Check: Docking allows two separate spacecraft launched on different rockets to join together safely in orbit.',
    wrongOptionsAnalysis: '',
    modelAnswer:
      '1. Meaning: Space docking is the controlled rendezvous and physical locking of two spacecraft orbiting Earth at ~28,000 km/h.\n2. Why Needed: No single rocket can carry an entire space station at once. With SpaDeX docking technology, India can launch separate modules of the Bharatiya Antariksh Station on different rockets and assemble them in space, as well as transfer astronauts, oxygen, and fuel.',
    isExpected: false,
    relevanceLevel: 'Medium',
    expectedReason: '',
    status: 'published',
  },
];

export const SEED_VOCABULARY = [
  {
    weekLabel: 'Week 1 · Dec 2026',
    word: 'Pragmatic',
    partOfSpeech: 'Adjective',
    simpleMeaning: 'Dealing with things sensibly and realistically based on practical outcomes rather than pure theory.',
    hindiMeaning: 'व्यावहारिक / यथार्थवादी',
    synonymsJson: ['Practical', 'Realistic', 'Sensible', 'Utilitarian'],
    antonymsJson: ['Idealistic', 'Impractical', 'Dogmatic'],
    exampleSentence:
      'The Monetary Policy Committee adopted a pragmatic stance by balancing inflation control with domestic credit growth.',
    dailyUsageNote: 'Ideal for UPSC Mains GS-2/GS-3 policy and diplomacy conclusions.',
    quizQuestion: 'Which word is the closest synonym of "Pragmatic" in policy writing?',
    quizOptionsJson: ['Practical', 'Dogmatic', 'Arbitrary', 'Obsolete'],
    quizCorrectIndex: 0,
    isPublished: true,
  },
  {
    weekLabel: 'Week 1 · Dec 2026',
    word: 'Sovereign',
    partOfSpeech: 'Adjective / Noun',
    simpleMeaning: 'Possessing supreme, independent authority over governance, policy, or strategic technology.',
    hindiMeaning: 'संप्रभु / सर्वोच्च स्वतंत्र',
    synonymsJson: ['Autonomous', 'Independent', 'Self-governing'],
    antonymsJson: ['Subordinate', 'Dependent', 'Vassal'],
    exampleSentence:
      'Developing sovereign GPU compute under the IndiaAI Mission reduces strategic reliance on foreign cloud infrastructure.',
    dailyUsageNote: 'Frequently used in Polity Preamble answers and Science & Tech indigenization essays.',
    quizQuestion: 'What is the opposite (antonym) of "Sovereign"?',
    quizOptionsJson: ['Autonomous', 'Subordinate', 'Paramount', 'Supreme'],
    quizCorrectIndex: 1,
    isPublished: true,
  },
  {
    weekLabel: 'Week 1 · Dec 2026',
    word: 'Mitigate',
    partOfSpeech: 'Verb',
    simpleMeaning: 'To make something harmful, severe, or painful less intense or serious.',
    hindiMeaning: 'कम करना / घटाना',
    synonymsJson: ['Alleviate', 'Reduce', 'Moderate', 'Assuage'],
    antonymsJson: ['Aggravate', 'Intensify', 'Exacerbate'],
    exampleSentence:
      'Coastal mangrove restoration under MISHTI helps mitigate cyclone storm surges and coastal erosion.',
    dailyUsageNote: 'Essential verb in Environment, Disaster Management (NDMA), and Economy answers.',
    quizQuestion: 'Which of the following is an antonym of "Mitigate"?',
    quizOptionsJson: ['Alleviate', 'Moderate', 'Exacerbate', 'Calm'],
    quizCorrectIndex: 2,
    isPublished: true,
  },
  {
    weekLabel: 'Week 1 · Dec 2026',
    word: 'Resilience',
    partOfSpeech: 'Noun',
    simpleMeaning: 'The capacity of an economy, ecosystem, or institution to recover quickly from shocks.',
    hindiMeaning: 'लचीलापन / संकट से उबरने की क्षमता',
    synonymsJson: ['Adaptability', 'Toughness', 'Elasticity', 'Buoyancy'],
    antonymsJson: ['Fragility', 'Vulnerability', 'Brittleness'],
    exampleSentence:
      'Domestic semiconductor fabrication strengthens supply-chain resilience against global geopolitical disruptions.',
    dailyUsageNote: 'High-impact word for UPSC Essay, Disaster Risk Reduction, and Macroeconomics.',
    quizQuestion: 'Choose the best meaning of "Resilience":',
    quizOptionsJson: [
      'Ability to recover rapidly from shocks or difficulties',
      'Refusal to change old regulations',
      'Sudden collapse under pressure',
      'Temporary suspension of trade',
    ],
    quizCorrectIndex: 0,
    isPublished: true,
  },
  {
    weekLabel: 'Week 2 · Dec 2026',
    word: 'Equitable',
    partOfSpeech: 'Adjective',
    simpleMeaning: 'Fair and impartial, ensuring different groups receive just treatment according to need.',
    hindiMeaning: 'न्यायसंगत / निष्पक्ष',
    synonymsJson: ['Fair', 'Impartial', 'Just', 'Evenhanded'],
    antonymsJson: ['Biased', 'Discriminatory', 'Inequitable'],
    exampleSentence:
      'Constitutional delimitation debates center on ensuring equitable representation across both populous and low-fertility states.',
    dailyUsageNote: 'Use "equitable" instead of "equal" when discussing welfare, federalism, and climate justice.',
    quizQuestion: 'Which sentence uses "Equitable" accurately?',
    quizOptionsJson: [
      'The commission proposed an equitable formula protecting federal interests.',
      'The mountain peak was equitable above sea level.',
      'He felt equitable after running a marathon.',
      'The metal was heated to an equitable temperature of 500°C.',
    ],
    quizCorrectIndex: 0,
    isPublished: true,
  },
  {
    weekLabel: 'Week 2 · Dec 2026',
    word: 'Efficacy',
    partOfSpeech: 'Noun',
    simpleMeaning: 'The ability of a policy, vaccine, or mechanism to produce the intended result.',
    hindiMeaning: 'प्रभावशीलता / कार्यक्षमता',
    synonymsJson: ['Effectiveness', 'Potency', 'Efficiency'],
    antonymsJson: ['Ineffectiveness', 'Futility', 'Weakness'],
    exampleSentence:
      'Targeted liquidity tools like the Standing Deposit Facility improve the efficacy of monetary transmission.',
    dailyUsageNote: 'Great for CDS/CAPF English papers and analytical Mains evaluations.',
    quizQuestion: 'Identify the closest synonym for "Efficacy":',
    quizOptionsJson: ['Effectiveness', 'Futility', 'Hesitation', 'Ambiguity'],
    quizCorrectIndex: 0,
    isPublished: true,
  },
  {
    weekLabel: 'Week 2 · Dec 2026',
    word: 'Consensus',
    partOfSpeech: 'Noun',
    simpleMeaning: 'General agreement among diverse stakeholders or members of a committee.',
    hindiMeaning: 'सर्वसम्मति / आम सहमति',
    synonymsJson: ['Agreement', 'Accord', 'Harmony', 'Unanimity'],
    antonymsJson: ['Discord', 'Disagreement', 'Dissent'],
    exampleSentence:
      'Cooperative federalism depends on building federal consensus through institutions like the GST Council and Inter-State Council.',
    dailyUsageNote: 'Core vocabulary for GS-2 Federalism & International Relations.',
    quizQuestion: 'Which word is an antonym of "Consensus"?',
    quizOptionsJson: ['Accord', 'Discord', 'Harmony', 'Consent'],
    quizCorrectIndex: 1,
    isPublished: true,
  },
  {
    weekLabel: 'Week 2 · Dec 2026',
    word: 'Catalyst',
    partOfSpeech: 'Noun',
    simpleMeaning: 'A person, policy, or technology that speeds up positive change or transformation.',
    hindiMeaning: 'उत्प्रेरक / बदलाव को तेज करने वाला',
    synonymsJson: ['Stimulus', 'Impetus', 'Accelerator', 'Spark'],
    antonymsJson: ['Deterrent', 'Hindrance', 'Obstacle'],
    exampleSentence:
      'Digital Public Infrastructure such as UPI acted as a catalyst for financial inclusion across rural India.',
    dailyUsageNote: 'Strong opening metaphor for UPSC Essays and GS-3 answers.',
    quizQuestion: 'In governance writing, "Catalyst" refers to:',
    quizOptionsJson: [
      'A factor that accelerates significant change or growth',
      'A legal barrier preventing reform',
      'An outdated administrative procedure',
      'A temporary budgetary deficit',
    ],
    quizCorrectIndex: 0,
    isPublished: true,
  },
];

