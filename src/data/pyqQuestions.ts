import type { McqQuestion, OfficialPaperAsset } from '../types/exam.ts';

export const ALL_YEARS = [2021, 2022, 2023, 2024, 2025, 2026] as const;

export const ALL_SUBJECTS = [
  'Economics',
  'History',
  'Science & Tech',
  'Polity',
  'Geography',
  'Environment',
  'Current Affairs',
] as const;

export const EXAM_CATEGORIES = [
  'All Exams',
  'UPSC CSE',
  'SSC CGL / CHSL',
  'Banking (IBPS / SBI / RBI)',
  'State PCS',
  'Defence (CDS / NDA)',
  'Railways & Teaching',
] as const;

export const OFFICIAL_PAPERS: OfficialPaperAsset[] = [
  {
    year: 2026,
    title: 'UPSC Prelims 2026 General Studies Paper I (Set A)',
    paperCode: 'GS-1 · Set A · English',
    fileUrl: '/assets/aistudio/UPSC_Prelims_Question_Paper_2026_GS_1_Set_A_English_480b39bd20_b60a74e9.pdf',
    fileSize: '12 MB PDF',
  },
  {
    year: 2025,
    title: 'UPSC Prelims 2025 General Studies Paper I (Set A)',
    paperCode: 'GS-1 · Set A',
    fileUrl: '/assets/aistudio/Prelims_2025_Set_A_7cdeed24ac_e26f0c3937_4f366326.pdf',
    fileSize: '5.9 MB PDF',
  },
  {
    year: 2024,
    title: 'UPSC Prelims 2024 General Studies Paper I (Set A)',
    paperCode: 'GS-1 · Set A',
    fileUrl: '/assets/aistudio/UPSC_prelims_question_paper_2024_set_a_d2abf9b7e1_e62c39421e_9b82a31c.pdf',
    fileSize: '6.3 MB PDF',
  },
  {
    year: 2023,
    title: 'UPSC Prelims 2023 General Studies Paper I (Set A)',
    paperCode: 'GS-1 · Set A · Bilingual',
    fileUrl: '/assets/aistudio/UPSC_Prelims_General_Studies_Paper_1_2023_6da55b7359_14281f20.pdf',
    fileSize: '6.7 MB PDF',
  },
];

export const CURATED_PYQ_BANK: McqQuestion[] = [
  // 2026 Questions (Repeated & Core Themes)
  {
    id: 'pyq-2026-econ-1',
    question:
      'With reference to Sovereign Green Bonds (SGrBs) and Climate Finance in India, consider the following statements:',
    statements: [
      '1. Proceeds from Sovereign Green Bonds are strictly deployed in public sector projects that reduce the carbon intensity of the economy.',
      '2. Non-Resident Indians (NRIs) and Foreign Portfolio Investors (FPIs) are permitted to invest in Indian Sovereign Green Bonds under the Fully Accessible Route (FAR).',
      '3. Interest earned on Sovereign Green Bonds is completely exempt from income tax for domestic retail investors under Section 10.',
    ],
    options: [
      '1 and 2 only',
      '2 and 3 only',
      '1 and 3 only',
      '1, 2 and 3',
    ],
    correctIndex: 0,
    explanation:
      'Proceeds of Sovereign Green Bonds go to the Consolidated Fund of India and finance eligible green public sector projects. The RBI included SGrBs under the Fully Accessible Route (FAR) for FPIs/NRIs. However, interest income is taxable according to the investor’s slab (not tax-exempt).',
    subject: 'Economics',
    year: 2026,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2022, 2024, 2026],
    repeatPatternNote:
      'Green finance, Sovereign Bonds, and RBI FAR routes are recurring UPSC Economics & Banking themes across 2022, 2024, and 2026.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2026-sci-1',
    question:
      'With reference to India’s Gaganyaan and Orbital Space Programmes, consider the following statements:',
    statements: [
      '1. The Launch Vehicle Mark-3 (LVM3) human-rated configuration uses a solid, liquid, and cryogenic three-stage architecture.',
      '2. Vyommitra is a half-humanoid robot designed by ISRO to simulate human physiological and crew-module parameter monitoring in uncrewed test flights.',
      '3. Environmental Control and Life Support System (ECLSS) manages cabin pressure, oxygen supply, and CO2 scrubbing inside the orbital module.',
    ],
    options: [
      '1 only',
      '1 and 2 only',
      '2 and 3 only',
      '1, 2 and 3',
    ],
    correctIndex: 3,
    explanation:
      'All three statements are correct. Human-rated LVM3 (HLVM3) retains the S200 solid boosters, L110 liquid core, and C25 cryogenic upper stage with added Crew Escape System. Vyommitra validates crew systems on uncrewed missions, while ECLSS maintains habitable cabin conditions.',
    subject: 'Science & Tech',
    year: 2026,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2023, 2026],
    repeatPatternNote:
      'ISRO launch vehicles (PSLV/GSLV/LVM3) and cryogenic stages have been repeatedly tested in 2021, 2023, and 2026.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2026-hist-1',
    question:
      'With reference to the cultural history of medieval India, the terms "Amaram", "Nayankara", and "Ayagar" were associated with:',
    options: [
      'Revenue and military-feudal administration under the Vijayanagara Empire',
      'Maritime guild networks of the Chola dynasty',
      'Land measurement units introduced under Sher Shah Suri',
      'Sufi hospice endowments during the Delhi Sultanate',
    ],
    correctIndex: 0,
    explanation:
      'Under the Vijayanagara Empire, the Nayankara system assigned territories (Amaram) to military chiefs (Amara-nayakas) in return for maintaining troops, while the Ayagar system governed village-level hereditary functionaries.',
    subject: 'History',
    year: 2026,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2023, 2026],
    repeatPatternNote:
      'Vijayanagara administrative terms (Amara-nayakas, Ashtadiggajas, Mahanavami Dibba) repeat frequently across UPSC and State PCS.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2026-ca-1',
    question:
      'With reference to the "IndiaAI Mission" and National Quantum Mission, consider the following statements:',
    statements: [
      '1. The IndiaAI Mission aims to build a high-end scalable AI compute infrastructure using public-private partnerships.',
      '2. Under the National Quantum Mission, four Thematic Hubs (T-Hubs) are focused on Quantum Computing, Quantum Communication, Quantum Sensing & Metrology, and Quantum Materials & Devices.',
    ],
    options: [
      '1 only',
      '2 only',
      'Both 1 and 2',
      'Neither 1 nor 2',
    ],
    correctIndex: 2,
    explanation:
      'Both statements are correct. The IndiaAI Mission builds national GPU compute capacity alongside indigenous foundational models and datasets, while the National Quantum Mission operates through four dedicated Thematic Hubs in premier institutes.',
    subject: 'Current Affairs',
    year: 2026,
    examCategory: 'All Exams',
    isRepeated: false,
    source: 'PYQ Archive',
  },

  // 2025 Questions
  {
    id: 'pyq-2025-econ-1',
    question:
      'Consider the following statements regarding the Reserve Bank of India’s Monetary Policy Committee (MPC):',
    statements: [
      '1. The MPC is a statutory body established under the Reserve Bank of India Act, 1934 (as amended in 2016).',
      '2. It consists of six members, with three from the RBI and three nominated by the Central Government.',
      '3. The Governor of the RBI serves as the ex-officio Chairperson and has a second or casting vote in case of a tie.',
    ],
    options: [
      '1 and 2 only',
      '2 and 3 only',
      '1 and 3 only',
      '1, 2 and 3',
    ],
    correctIndex: 3,
    explanation:
      'All three statements are accurate. Section 45ZB of the amended RBI Act, 1934 provides for the 6-member statutory MPC tasked with maintaining the flexible inflation targeting framework (4% ± 2% CPI), chaired by the RBI Governor who holds a casting vote.',
    subject: 'Economics',
    year: 2025,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2023, 2025],
    repeatPatternNote:
      'RBI MPC composition, inflation targeting, and repo rate mechanisms are among the highest-frequency repeated topics in UPSC & Banking exams.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2025-hist-1',
    question:
      'Which of the following pairs of ancient Indian texts and their primary subject matter is/are correctly matched?',
    statements: [
      '1. Milindapanha — Philosophical dialogue between Indo-Greek ruler Menander and Buddhist monk Nagasena',
      '2. Mudrarakshasa — Political drama depicting Chandragupta Maurya’s rise to power',
      '3. Parishishtaparvan — Jaina biographical chronicle authored by Hemachandra',
    ],
    options: [
      'Only one pair',
      'Only two pairs',
      'All three pairs',
      'None',
    ],
    correctIndex: 2,
    explanation:
      'All three pairs are correctly matched. Milindapanha records Nagasena’s dialogue with Menander; Mudrarakshasa by Vishakhadatta dramatizes Chanakya and Chandragupta Maurya; Parishishtaparvan is Hemachandra’s celebrated Jaina work.',
    subject: 'History',
    year: 2025,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2022, 2024, 2025],
    repeatPatternNote:
      'Ancient literary works & authors (Vishakhadatta, Kalidasa, Ashvaghosha, Hemachandra) appear repeatedly in Prelims.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2025-pol-1',
    question:
      'Under the Constitution of India, which of the following statements is correct regarding the Anti-Defection Law (Tenth Schedule)?',
    options: [
      'The Presiding Officer of the House has final, unreviewable jurisdiction over disqualification petitions.',
      'The Constitution specifies a strict 90-day time limit for the Speaker to decide a disqualification petition.',
      'A nominated member is disqualified if they join any political party after six months from the date of taking their seat.',
      'Merger of a political party is valid under the Tenth Schedule only if at least one-third of its legislators agree.',
    ],
    correctIndex: 2,
    explanation:
      'Under Paragraph 2(3) of the Tenth Schedule, a nominated member has 6 months to join a political party; joining after 6 months invites disqualification. In Kihoto Hollohan (1992), the Supreme Court held the Speaker’s decision is subject to judicial review. Merger requires two-thirds (not one-third) of members.',
    subject: 'Polity',
    year: 2025,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2022, 2025],
    repeatPatternNote:
      'Tenth Schedule (Anti-Defection), Kihoto Hollohan judgment, and Speaker’s powers are recurring Polity staples.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2025-sci-1',
    question:
      'In the context of biotechnology and medical science, what is the primary function of "CAR-T cell therapy"?',
    options: [
      'Replacing defective mitochondrial DNA in embryos prior to implantation',
      'Genetically engineering a patient’s own T-cells to recognize and destroy specific cancer cells',
      'Synthesizing monoclonal antibodies in plant leaves for viral prophylaxis',
      'Using bacteriophages to eliminate antibiotic-resistant gut bacteria',
    ],
    correctIndex: 1,
    explanation:
      'Chimeric Antigen Receptor (CAR) T-cell therapy modifies a patient’s T-lymphocytes ex vivo so they express receptors targeting specific tumor antigens (such as CD19 in B-cell leukemias and lymphomas). India’s indigenous NexCAR19 is a landmark example.',
    subject: 'Science & Tech',
    year: 2025,
    examCategory: 'All Exams',
    isRepeated: true,
    repeatedYears: [2023, 2025],
    repeatPatternNote:
      'Gene editing (CRISPR), T-cells/B-cells immunity, and CAR-T therapy regularly repeat in Science & Tech.',
    source: 'PYQ Archive',
  },

  // 2024 Questions
  {
    id: 'pyq-2024-econ-1',
    question:
      'Consider the following statements regarding Digital Public Infrastructure (DPI) and the Unified Payments Interface (UPI):',
    statements: [
      '1. UPI was developed by the National Payments Corporation of India (NPCI), a not-for-profit entity set up by the RBI and IBA.',
      '2. UPI Lite allows small-value offline/on-device wallet transactions without requiring real-time core banking validation for each payment.',
      '3. India Stack’s consent layer is operationalized through the Account Aggregator framework regulated by the RBI and financial sector regulators.',
    ],
    options: [
      '1 only',
      '1 and 2 only',
      '2 and 3 only',
      '1, 2 and 3',
    ],
    correctIndex: 3,
    explanation:
      'All three statements are correct. NPCI operates UPI; UPI Lite provides an on-device wallet for low-value payments reducing core-banking load; and the Account Aggregator (AA) framework forms the consent-based data-sharing layer of India Stack.',
    subject: 'Economics',
    year: 2024,
    examCategory: 'Banking (IBPS / SBI / RBI)',
    isRepeated: true,
    repeatedYears: [2023, 2024, 2026],
    repeatPatternNote:
      'Digital Public Infrastructure (UPI, ONDC, Account Aggregator, CBDC e-Rupee) has appeared repeatedly from 2023 onwards.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2024-geo-1',
    question:
      'Consider the following pairs of rivers and the water bodies into which they primarily drain:',
    statements: [
      '1. Mekong — South China Sea',
      '2. Danube — Black Sea',
      '3. Volga — Caspian Sea',
      '4. Zambezi — Atlantic Ocean',
    ],
    options: [
      'Only one pair',
      'Only two pairs',
      'Only three pairs',
      'All four pairs',
    ],
    correctIndex: 2,
    explanation:
      'Pairs 1, 2, and 3 are correctly matched: Mekong drains into the South China Sea, Danube into the Black Sea, and Volga into the Caspian Sea. However, the Zambezi River drains eastward into the Indian Ocean, not the Atlantic Ocean.',
    subject: 'Geography',
    year: 2024,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2023, 2024],
    repeatPatternNote:
      'World river drainage basins, lakes, and conflict-region mapping repeat every single year in UPSC Prelims.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2024-env-1',
    question:
      'With reference to the Ramsar Convention on Wetlands, consider the following statements:',
    statements: [
      '1. The Montreux Record is a register of wetland sites on the List of Wetlands of International Importance where changes in ecological character have occurred or are occurring.',
      '2. In India, Keoladeo National Park and Loktak Lake are currently listed under the Montreux Record.',
      '3. Chilika Lake was placed on the Montreux Record in 1993 and later removed after successful restoration.',
    ],
    options: [
      '1 only',
      '1 and 2 only',
      '2 and 3 only',
      '1, 2 and 3',
    ],
    correctIndex: 3,
    explanation:
      'All three statements are correct. Keoladeo National Park (Rajasthan) and Loktak Lake (Manipur) remain on the Montreux Record, while Chilika Lake (Odisha) was removed in 2002 following effective siltation-management and restoration efforts.',
    subject: 'Environment',
    year: 2024,
    examCategory: 'State PCS',
    isRepeated: true,
    repeatedYears: [2022, 2024, 2025],
    repeatPatternNote:
      'Ramsar sites, Montreux Record, and National Parks are perennial Environment favorites in UPSC and State PCS.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2024-hist-1',
    question:
      'Who among the following rulers of ancient India was referred to as "Devanampiya Piyadassi" in rock and pillar edicts, with his personal name explicitly mentioned in the Maski and Gujarra inscriptions?',
    options: [
      'Chandragupta Maurya',
      'Bindusara',
      'Ashoka',
      'Samudragupta',
    ],
    correctIndex: 2,
    explanation:
      'Emperor Ashoka adopted the title "Devanampiya Piyadassi" across most of his edicts, while minor rock edicts at Maski (Karnataka), Gujarra (Madhya Pradesh), Nittur, and Udegolam explicitly mention his personal name "Ashoka".',
    subject: 'History',
    year: 2024,
    examCategory: 'SSC CGL / CHSL',
    isRepeated: true,
    repeatedYears: [2021, 2022, 2024],
    repeatPatternNote:
      'Ashokan inscriptions (Maski, Rummindei, Girnar, Kanganahalli) are repeatedly asked across UPSC, State PCS, and SSC.',
    source: 'PYQ Archive',
  },

  // 2023 Authentic Questions (from UPSC Prelims 2023 GS-1 Paper!)
  {
    id: 'pyq-2023-sci-99',
    question:
      'Consider the following heavy industries: 1. Fertilizer plants  2. Oil refineries  3. Steel plants. Green hydrogen is expected to play a significant role in decarbonizing how many of the above industries?',
    options: [
      'Only one',
      'Only two',
      'All three',
      'None',
    ],
    correctIndex: 2,
    explanation:
      'From UPSC Prelims 2023 GS-1 (Q99): Green hydrogen can replace grey hydrogen in ammonia production (fertilizer plants) and hydrocracking/desulfurization (oil refineries), and replace coking coal as a reducing agent in Direct Reduced Iron (steel plants). Thus, all three.',
    subject: 'Science & Tech',
    year: 2023,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2023, 2025],
    repeatPatternNote:
      'Green Hydrogen Mission, decarbonization of hard-to-abate sectors, and electrolyzers continue to repeat across 2023–2026.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2023-ca-100',
    question:
      'Consider the following statements about G-20:',
    statements: [
      '1. The G-20 group was originally established as a platform for the Finance Ministers and Central Bank Governors to discuss the international economic and financial issues.',
      '2. Digital public infrastructure is one of India’s G-20 priorities.',
    ],
    options: [
      '1 only',
      '2 only',
      'Both 1 and 2',
      'Neither 1 nor 2',
    ],
    correctIndex: 2,
    explanation:
      'From UPSC Prelims 2023 GS-1 (Q100): G20 began in 1999 as a forum for Finance Ministers and Central Bank Governors (upgraded to Leaders’ Summit in 2008). India championed Digital Public Infrastructure (DPI) as a key G20 presidency priority.',
    subject: 'Current Affairs',
    year: 2023,
    examCategory: 'UPSC CSE',
    isRepeated: false,
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2023-geo-97',
    question:
      'Consider the following pairs (Area of conflict mentioned in news — Country where it is located):',
    statements: [
      '1. Donbas — Syria',
      '2. Kachin — Ethiopia',
      '3. Tigray — North Yemen',
    ],
    options: [
      'Only one',
      'Only two',
      'All three',
      'None',
    ],
    correctIndex: 3,
    explanation:
      'From UPSC Prelims 2023 GS-1 (Q97): None of the pairs are correctly matched. Donbas is in Ukraine (not Syria), Kachin is in Myanmar (not Ethiopia), and Tigray is in Ethiopia (not North Yemen).',
    subject: 'Geography',
    year: 2023,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2022, 2023, 2024],
    repeatPatternNote:
      'Mapping conflict zones & regions in news (Levant, Sahel, Horn of Africa, Eastern Europe) is a direct recurring Prelims pattern.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2023-ca-98',
    question:
      'In recent years, Chad, Guinea, Mali and Sudan caught international attention for which one of the following reasons common to all of them?',
    options: [
      'Discovery of rich deposits of rare earth elements',
      'Establishment of Chinese military bases',
      'Southward expansion of Sahara Desert',
      'Successful coups',
    ],
    correctIndex: 3,
    explanation:
      'From UPSC Prelims 2023 GS-1 (Q98): Chad, Guinea, Mali, and Sudan (as well as Burkina Faso and Niger) experienced military coups in the Sahel and surrounding African belt.',
    subject: 'Current Affairs',
    year: 2023,
    examCategory: 'Defence (CDS / NDA)',
    isRepeated: false,
    source: 'PYQ Archive',
  },

  // 2022 Questions
  {
    id: 'pyq-2022-econ-1',
    question:
      'In India, which one of the following is responsible for maintaining price stability by controlling inflation?',
    options: [
      'Department of Consumer Affairs',
      'Expenditure Management Commission',
      'Financial Stability and Development Council',
      'Reserve Bank of India',
    ],
    correctIndex: 3,
    explanation:
      'From UPSC Prelims 2022 GS-1: Under the amended RBI Act, 1934, the primary objective of monetary policy operated by the Reserve Bank of India (RBI) is to maintain price stability while keeping in mind the objective of growth.',
    subject: 'Economics',
    year: 2022,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2022, 2025],
    repeatPatternNote:
      'RBI’s statutory mandate for price stability and monetary policy tools repeats across 2021, 2022, and 2025.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2022-hist-1',
    question:
      'Consider the following freedom fighters: 1. Barindra Kumar Ghosh  2. Jogesh Chandra Chatterjee  3. Rash Behari Bose. Who of the above was/were actively associated with the Ghadar Party?',
    options: [
      '1 and 2',
      '2 only',
      '1 and 3',
      '3 only',
    ],
    correctIndex: 3,
    explanation:
      'From UPSC Prelims 2022 GS-1: Rash Behari Bose was actively linked with the Ghadar movement and planned the 1915 Ghadar mutiny in India before escaping to Japan. Barindra Kumar Ghosh (Jugantar/Anushilan) and Jogesh Chandra Chatterjee (HRA) were associated with revolutionary organizations in Bengal/North India.',
    subject: 'History',
    year: 2022,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2022, 2024],
    repeatPatternNote:
      'Ghadar Party, HRA/HSRA, and revolutionary freedom fighters are frequently repeated Modern History topics.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2022-sci-1',
    question:
      'Which of the following statements best describes the term "Web 3.0"?',
    statements: [
      '1. Web 3.0 technology enables people to control their own data.',
      '2. In Web 3.0 world, there can be blockchain-based social networks.',
      '3. Web 3.0 is operated by users collectively rather than a corporation.',
    ],
    options: [
      '1 and 2 only',
      '2 and 3 only',
      '1 and 3 only',
      '1, 2 and 3',
    ],
    correctIndex: 3,
    explanation:
      'From UPSC Prelims 2022 GS-1: Web 3.0 emphasizes decentralization via blockchains, user data sovereignty, and community/DAO governance rather than centralized platform monopolies.',
    subject: 'Science & Tech',
    year: 2022,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2022, 2024],
    repeatPatternNote:
      'Emerging digital tech (Web 3.0, Blockchain, SaaS, Quantum, AI) recurs every 1–2 years.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2022-pol-1',
    question:
      'Consider the following statements regarding the Deputy Speaker of Lok Sabha:',
    statements: [
      '1. As per the Rules of Procedure and Conduct of Business in Lok Sabha, the election of Deputy Speaker shall be held on such date as the Speaker may fix.',
      '2. There is a mandatory provision that the election of a candidate as Deputy Speaker of Lok Sabha shall be from either the principal opposition party or the ruling party.',
      '3. The Deputy Speaker has the same power as of the Speaker when presiding over the sitting of the House and no appeal lies against his rulings.',
    ],
    options: [
      '1 and 3 only',
      '1, 2 and 3',
      '2 and 3 only',
      '1 and 2 only',
    ],
    correctIndex: 0,
    explanation:
      'From UPSC Prelims 2022 GS-1: Statements 1 and 3 are correct. Statement 2 is incorrect because choosing the Deputy Speaker from the opposition is a parliamentary convention, not a mandatory constitutional or rule-based provision.',
    subject: 'Polity',
    year: 2022,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2022, 2024],
    repeatPatternNote:
      'Parliamentary Presiding Officers (Speaker, Deputy Speaker, Pro-tem Speaker) and convention vs. constitution distinctions repeat often.',
    source: 'PYQ Archive',
  },

  // 2021 Questions
  {
    id: 'pyq-2021-econ-1',
    question:
      'With reference to "Urban Cooperative Banks" in India, consider the following statements:',
    statements: [
      '1. They are supervised and regulated by local boards set up by the State Governments.',
      '2. They can issue equity shares and preference shares.',
      '3. They were brought under the purview of the Banking Regulation Act, 1949 through an Amendment in 1966.',
    ],
    options: [
      '1 only',
      '2 and 3 only',
      '1 and 3 only',
      '1, 2 and 3',
    ],
    correctIndex: 1,
    explanation:
      'From UPSC Prelims 2021 GS-1: Urban Cooperative Banks (UCBs) are supervised and regulated by the RBI (strengthened further by the Banking Regulation Amendment Act, 2020), not local State boards. Under RBI’s 2020 guidelines they can issue equity/preference shares, and were brought under the BR Act in 1966.',
    subject: 'Economics',
    year: 2021,
    examCategory: 'Banking (IBPS / SBI / RBI)',
    isRepeated: true,
    repeatedYears: [2021, 2023],
    repeatPatternNote:
      'Cooperative Banks, Regional Rural Banks, and RBI regulatory powers repeat in UPSC and Banking exams.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2021-hist-1',
    question:
      'Which one of the following ancient towns is well-known for its elaborate system of water harvesting and management by building a series of dams and channelizing water into connected reservoirs?',
    options: [
      'Dholavira',
      'Kalibangan',
      'Rakhigarhi',
      'Ropar',
    ],
    correctIndex: 0,
    explanation:
      'From UPSC Prelims 2021 GS-1: Dholavira (Gujarat), a UNESCO World Heritage Site of the Indus Valley Civilization, is famous for its sophisticated rock-cut reservoirs, check dams, and water-harvesting channels.',
    subject: 'History',
    year: 2021,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2023, 2025],
    repeatPatternNote:
      'Indus Valley Civilization sites (Dholavira, Lothal, Kalibangan, Rakhigarhi) and their unique features repeat relentlessly.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2021-sci-1',
    question:
      'In the context of hereditary diseases, consider the following statements regarding Mitochondrial Replacement Therapy (MRT):',
    statements: [
      '1. Passing on mitochondrial diseases from parent to child can be prevented by mitochondrial replacement therapy either before or after in vitro fertilization of egg.',
      '2. A child inherits mitochondrial diseases entirely from mother and not from father.',
    ],
    options: [
      '1 only',
      '2 only',
      'Both 1 and 2',
      'Neither 1 nor 2',
    ],
    correctIndex: 2,
    explanation:
      'From UPSC Prelims 2021 GS-1: Both statements are correct. Mitochondrial DNA is maternally inherited, and MRT (such as pronuclear transfer or maternal spindle transfer) prevents transmission either before or after IVF.',
    subject: 'Science & Tech',
    year: 2021,
    examCategory: 'UPSC CSE',
    isRepeated: true,
    repeatedYears: [2021, 2024],
    repeatPatternNote:
      'Cell biology, mitochondrial DNA, and assisted reproductive technologies are repeated Prelims biology topics.',
    source: 'PYQ Archive',
  },
  {
    id: 'pyq-2021-pol-1',
    question:
      'Under the Indian Constitution, concentration of wealth violates:',
    options: [
      'The Right to Equality',
      'The Directive Principles of State Policy',
      'The Right to Freedom',
      'The Concept of Welfare',
    ],
    correctIndex: 1,
    explanation:
      'From UPSC Prelims 2021 GS-1: Article 39(c) under Part IV (Directive Principles of State Policy) directs the State to ensure that the operation of the economic system does not result in the concentration of wealth and means of production to the common detriment.',
    subject: 'Polity',
    year: 2021,
    examCategory: 'State PCS',
    isRepeated: true,
    repeatedYears: [2021, 2023, 2025],
    repeatPatternNote:
      'DPSPs (Articles 38, 39, 44, 48A) and Fundamental Rights philosophical foundations are high-repeat Polity questions.',
    source: 'PYQ Archive',
  },
];
