// 公司类页面的英文文案（与中文原文一一对应，术语沿用行业常用表达）。

export const aboutEn = {
  badge: 'Company profile · 01',
  heading: 'Technology shaping a safer future',
  intro: [
    'Xiamen Zhonghezhong Technology Co., Ltd. (ZHZ Tech) focuses on technology innovation and industrial empowerment. It is a national high-tech enterprise, a leading enterprise under the 15th batch of Xiamen’s “Double Hundred Plan”, the lead unit of the municipal key technology programme “Research and Industrialisation of High Spatio-temporal Resolution Hydrogen Monitoring Technology”, and a teaching practice base of Shanghai Polytechnic University.',
    'Guided by the principle of “technology shaping a safer future”, the company combines software development, precise analytical testing, front-line industry experience and a mature supply chain. We apply digital technology in agriculture, support public security food-drug-environment investigation and procuratorial public-interest litigation with on-site intelligent case handling, and provide rapid, highly sensitive analytical testing together with full-lifecycle engineering services.',
  ],
  buttonQualifications: 'Qualifications & partnerships',
  buttonResearch: 'Research & engineering',
  pillarsLabel: 'THREE STRATEGIC PILLARS',
  pillarsTitle: 'Three strategic business pillars',
  pillarsDescription: 'Built on the company’s core business structure, ZHZ Tech works across digital public security, digital agriculture and industry AI agents to advance modern, intelligent supervision.',
  pillars: [
    {
      badge: 'Business direction 1',
      title: 'Digital public security · the last line of defence for food, drug and environment safety',
      paragraphs: [
        'Drawing on digital public security and AI-assisted analysis, we build an integrated intelligent supervision platform for food, drug and environmental cases, closely combining advanced forensic testing with standardised law-enforcement procedures.',
        'The platform supports food and drug safety, biosafety, ecological environment, intellectual property and forest resources, moving public-security food-drug-environment testing towards specialised, standardised, accurate and refined practice. It is already in use at police academies and enforcement units at provincial, municipal and county level.',
      ],
      linkLabel: 'View the food-drug-environment investigation solution',
    },
    {
      badge: 'Business direction 2',
      title: 'Digital agriculture · a closed loop across the smart agriculture value chain',
      paragraphs: [
        'Our digital agriculture portfolio covers the entire chain and has delivered farm operation records (“one product, one code”), integrated smart enforcement, agricultural input assurance and agricultural quality and safety supervision platforms at scale.',
        'The approach turns regional models, product innovation and programme benefits into real outcomes, supporting regional agricultural safety, safer agricultural products and rural revitalisation. The Xiamen farm records platform now runs across the whole city, and its experience was presented at the Ministry of Agriculture and Rural Affairs as a national good practice.',
      ],
      linkLabel: 'View the digital agriculture solution',
    },
    {
      badge: 'Business direction 3',
      title: 'AI agents · a cross-industry intelligent supervision framework',
      paragraphs: [
        'Based on AI agent technology we build intelligent supervision systems that combine advanced intelligent testing, high-precision analytical algorithms and automated decision models to improve both supervision efficiency and safety.',
        'AI agents are already applied in government supervision, healthcare, environmental monitoring and other key areas, where they have delivered measurable results and become an important support for intelligent development.',
      ],
      linkLabel: 'Explore digital platforms and AI agents',
    },
  ],
  cultureLabel: 'CULTURE & MISSION',
  cultureTitle: 'Culture and values',
  cultureDescription: 'Driven by a commitment to national science and technology, and grounded in rigour and pragmatism, we keep working on core precision testing technology.',
  culture: [
    ['Core belief', 'Technology shaping a safer future: connecting on-site testing with back-end decision-making through digital and intelligent technology.'],
    ['Mission', 'Make every test more accurate and every lead more transparent, protecting public health and the ecological baseline.'],
    ['Technical principles', 'Verify rigorously and seek truth: every equipment selection and algorithm design is validated under real working conditions.'],
    ['Collaboration', 'Deep industry-academia-research collaboration with CAS institutes, leading universities and front-line users to translate research into practice.'],
  ] as [string, string][],
  partnersLabel: 'ACADEMIC PARTNERS',
  partnersTitle: 'Academic and research partners',
  partnersDescription: 'Long-term collaboration and practical training arrangements with leading research institutes and universities in China.',
  partners: [
    { name: 'Chinese Academy of Sciences', desc: 'Joint laboratory with the Xiamen Institute of Rare Earth Materials, working on miniaturised photoelectric detection, advanced materials and hydrogen monitoring.' },
    { name: 'Xiamen University', desc: 'Joint work on modern analytical science, chemometric algorithms and cross-disciplinary spectroscopy and mass spectrometry.' },
    { name: 'Fuzhou University', desc: 'Collaboration on environmental sensing, industrial process online monitoring and embedded systems engineering.' },
    { name: 'Fujian Police College', desc: 'Joint training base for on-site forensic evidence collection and digital food-drug-environment investigation talent development.' },
  ],
  locationsTitle: 'Head office and laboratory',
  locationsLinkText: 'Arrange a visit or business meeting',
  locations: [
    { title: 'Head office (business and R&D)', note: 'Responsible for software R&D, digital middle-platform development, business operations and the national sales network.' },
    { title: 'Laboratory (joint lab and precision instruments)', note: 'Based at the CAS Xiamen Institute of Rare Earth Materials, covering high-precision mass spectrometry, optical calibration, sample testing and method validation.' },
  ],
}

export const qualificationsEn = {
  intro: [
    ['National high-tech enterprise', 'Assessed by the national high-tech enterprise accreditation authority, with independent intellectual property and R&D capability in intelligent analytical instruments, miniature photoelectric sensors and industry supervision digital platforms.'],
    ['Xiamen “Double Hundred Plan” enterprise (15th batch)', 'Selected as a leading entrepreneurial talent enterprise under Xiamen’s high-level talent “Double Hundred Plan”, benefiting from major government funding and high-level innovation platforms.'],
    ['Lead unit of a municipal key technology programme', 'As the lead unit, the company undertakes the Xiamen key technology programme “Research and Industrialisation of High Spatio-temporal Resolution Hydrogen Monitoring Technology”, addressing key detection technology for clean energy and hydrogen safety.'],
    ['Teaching practice base of Shanghai Polytechnic University', 'A close university-enterprise partnership providing a teaching practice base, jointly training talent in analytical instrument engineering, computer measurement and control, and IoT.'],
  ] as [string, string][],
  sourceNote: 'The information above is based on the company’s publicly published qualifications and formal government programme approvals. Scanned certificates, patent lists or cooperation evidence are available on request.',
  partnersLabel: 'PARTNERS',
  partnersTitle: 'Strategic academic partners',
  partnersDescription: 'ZHZ Tech deepens industry-academia-research collaboration with leading institutes to strengthen core technology foundations.',
  partners: [
    ['Chinese Academy of Sciences', 'A joint base for advanced spectroscopy, mass spectrometry and new sensing technology, with joint development of key photoelectric detection components at the CAS Xiamen Institute of Rare Earth Materials.'],
    ['Xiamen University', 'Combining Xiamen University’s strengths in chemistry, chemical engineering and life sciences to develop sample preparation and ultra-sensitive qualitative and quantitative methods for complex matrices.'],
    ['Fujian Police College', 'A joint laboratory for food-drug-environment crime investigation and trace evidence extraction, developing portable forensic equipment and analysis software for police front-line needs.'],
    ['Shanghai Polytechnic University', 'A joint teaching practice base and engineering transfer centre advancing IoT hardware and software integration and industrialisation.'],
  ] as [string, string][],
  buttonContact: 'Request the supporting documents',
  buttonResearch: 'Go to research & engineering',
}

export const researchEn = {
  platformsLabel: 'FOUR CORE PLATFORMS',
  platformsTitle: 'Four core in-house technology platforms',
  platformsDescription: 'Full-chain development from underlying physics and opto-mechatronic structures to intelligent analysis algorithms.',
  platforms: [
    { badge: 'Online trace detection', title: 'Time-of-flight mass spectrometry (TOF-MS)', text: 'Covering proton transfer reaction TOF-MS (PTR-TOF MS) and ultraviolet single-photon ionisation TOF-MS (UVP-TOF MS). pptv-level volatile organic compounds (VOCs) are analysed in seconds with direct injection and no complex sample preparation, supporting continuous industrial emission monitoring and breath-based drug screening.' },
    { badge: 'Highly integrated field screening', title: 'Multi-spectral miniature photoelectric rapid testing', text: 'Integrating portable Raman molecular fingerprint identification, full-spectrum multi-channel absorbance measurement and high-precision colloidal gold quantitative reading algorithms. Compact and shock-resistant, it delivers field results in minutes for hundreds of pesticide and veterinary drug residues, prohibited additives and water quality indicators.' },
    { badge: 'Industrial-grade lock-in detection', title: 'Industrial NIR online process analysis', text: 'The in-house ZHZIR-OL-Pro online NIR system uses a cooled single-wavelength InGaAs detector, optical chopping and lock-in amplification with dual-wavelength reference calibration, rejecting strong workshop lighting interference and material temperature fluctuation for 24/7 continuous non-destructive monitoring.' },
    { badge: 'End-to-end digital closed loop', title: 'Device-cloud IoT and IT-application-innovation platform', text: 'R&D covering offline Android field testing apps, WeChat mini-programs and big-data visualisation platforms for public security and agriculture supervision, with QR-code blockchain traceability and multi-dimensional analysis, fully adapted to domestic operating systems and national IT security standards.' },
  ],
  projectEyebrow: 'KEY GOVERNMENT RESEARCH PROJECT',
  projectTitle: 'Lead unit: Xiamen key technology programme “Research and Industrialisation of High Spatio-temporal Resolution Hydrogen Monitoring Technology”',
  projectParagraphs: [
    'As a key secondary clean energy under the national dual-carbon strategy, hydrogen is highly flammable, explosive and has very small molecules, making micro-leaks likely in pipelines and high-pressure vessels at refuelling stations. Traditional electrochemical sensors respond slowly, have short lifetimes and are easily poisoned.',
    'As the lead unit, ZHZ Tech works with the CAS Xiamen Institute of Rare Earth Materials and Shanghai Polytechnic University on miniaturised photoelectric detection, wide-temperature compensation and anti-interference algorithms for complex gas matrices, achieving millisecond response and high sensitivity and advancing domestically developed explosion-proof instruments.',
  ],
  projectLink: 'View the detailed research material',
  verificationLabel: 'VERIFICATION & STANDARDS',
  verificationTitle: 'Verify first, deploy second',
  verificationDescription: 'Every equipment selection, optical parameter and data protocol goes through standardised end-to-end verification.',
  verification: [
    ['Real working conditions', 'Field assessment in farmland, checkpoints and plant pipework, simulating temperature, humidity, vibration and electromagnetic interference.'],
    ['Methods and calibration', 'Limit of detection, linear range, spike recovery and cross-interference experiments in the joint laboratory.'],
    ['Software-hardware testing', 'End-to-end device protocols, encrypted transmission and approval workflows, with 24/7 high-load stability testing.'],
    ['Standard delivery', 'Standard operating procedures, operator certification training and full-lifecycle metrology and maintenance support.'],
  ] as [string, string][],
}

export const privacyEn = [
  { heading: 'What we collect', text: 'In the enquiry form we collect the name, contact details, organisation (optional), enquiry type, product or solution of interest and requirement description that you provide. The system also records the submission time, reference number and source page. To limit abnormal requests, the system uses a network-address digest processed with a server key; the original IP address is not stored with the enquiry record.' },
  { heading: 'How we use it', text: 'The information is used to confirm the requirement and to arrange contact and follow-up by our business or technical staff. The form is not shown publicly. Authorised staff can process enquiries in the back office. If an external notification service is enabled, the notification contains only the reference number, type and subject, and does not transmit the contact details or the full enquiry text.' },
  { heading: 'Retention and deletion', text: 'Enquiries are stored in the database configured by the site operator. Operators should review and clean records periodically, keeping them no longer than necessary for the purpose of the enquiry. You may request access, correction or deletion of the information you submitted using the contact details on this page; we may need to verify your identity and the relevant reference number.' },
  { heading: 'Service providers, storage location and retention', text: process.env.PRIVACY_INFRASTRUCTURE_EN?.trim() || 'For details about the hosting and storage providers used by this website, where enquiry records are stored and how long they are kept, contact Xiamen Zhonghezhong Technology using the details below.' },
  { heading: 'Browser storage and content', text: 'Optional cookie-free analytics count page visits, school equipment views, enquiry starts and successful submissions. These events exclude names, contact details, messages and reference numbers. Back-office login requires an authentication cookie to keep staff signed in. Page images and files are served by this site or by the file storage configured by the operator.' },
  { heading: 'Contact and reminders', text: 'For personal-information requests please contact info@zhz-tech.com or 0592-2112990. Please do not submit state secrets, case-sensitive material, images of identity documents, health data or other information unrelated to the purpose of the enquiry through this website form.' },
]
