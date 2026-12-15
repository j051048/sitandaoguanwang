/** 解决方案详情的英文内容（B3 批次），与中文原文逐段对应。 */
export type SolutionEn = {
  subtitle?: string
  description?: string
  audience?: string
  painPoints?: string[]
  benefits?: string[]
  steps?: string[]
  sections?: { heading?: string; text: string }[]
}

export const solutionEn: Record<string, SolutionEn> = {
  'public-security': {
    subtitle: 'On-site discovery, coordinated workflow and orderly evidence transfer.',
    description: 'The food-drug-environment investigation data platform is built on big data and intelligent technology for police and procuratorial case work. It integrates case data resources with on-site trace evidence workstations and Raman spectroscopy instruments to improve intelligence gathering, immediate analysis and dynamic early warning.',
    audience: 'Food-drug-environment investigation units, forensic examination teams, procuratorial public-interest litigation teams and related enforcement agencies',
    painPoints: [
      'On-site identification tools and case records are dispersed, and physical evidence is easily lost',
      'Test information has to be reorganised repeatedly across departments and hand-over steps',
      'Laboratory submission takes too long, while front-line officers need on-site screening evidence',
      'Equipment configuration does not match complex on-site investigation conditions',
    ],
    benefits: [
      'Integrated case data with multi-dimensional dynamic early warning',
      'On-site testing of more than 200 food, drug and environmental indicators',
      'Full traceability and solidification from lead registration and on-site evidence to case-file conversion',
      'Experienced expert team with deep industry-academia-research collaboration',
    ],
    steps: ['Lead intake', 'On-site rapid investigation', 'Electronic evidence solidification', 'Intelligent analysis and coordination', 'Transfer for prosecution'],
    sections: [
      { heading: 'Big data integration and dynamic early warning', text: 'The platform is designed for front-line investigation. It uses big data to integrate case leads, persons involved, historical test data and forensic reports, dynamically capturing illegal activity in food, drugs, counterfeit goods, the ecological environment and intellectual property. This narrows the scope of investigation, locates suspects accurately and significantly improves the speed and precision of case solving.' },
      { heading: 'Multi-function on-site trace evidence collection', text: 'Purpose-built mobile testing equipment includes the EFD-F-Pro trace evidence workstation and portable Raman spectrometers. The equipment combines Raman spectroscopy, new-generation spectrophotometry, colloidal gold and real-time gas monitoring to sample and immediately compare illegal food additives, toxic chemicals and poisons on site. Fingerprint capture, face comparison, ID card reading and electronic evidence recording are integrated so that the chain of leads obtained on site is complete and standardised.' },
      { heading: 'Front-line deployment and academy collaboration', text: 'ZHZ Tech has established practical training bases with Fujian Police College and other police and law academies. The solutions and equipment are already used by food-drug-environment investigation brigades, teams and police stations at various levels, providing solid technical support for combating counterfeit food and drugs and punishing environmental crime.' },
    ],
  },
  'food-safety': {
    subtitle: 'From on-site screening to a supervision loop that can be followed up.',
    description: 'Based on full-spectrum rapid food testing instruments, colloidal gold analysers and a digital supervision platform, we provide turnkey rapid-testing laboratory construction and multi-scenario screening that connect on-site testing, real-time data upload and follow-up handling.',
    audience: 'Market supervision departments, rapid-testing laboratories, wholesale food markets, school canteens and food producers and distributors',
    painPoints: [
      'A very wide range of test targets, methods and consumables makes instrument selection complex',
      'On-site screening records are disconnected from back-end supervision systems, so data is hard to aggregate',
      'Rapid-testing staff have uneven skills and lack standardised SOP guidance',
      'Ageing equipment without data connectivity makes risk early warning difficult',
    ],
    benefits: [
      'Highly sensitive multi-parameter full-spectrum and colloidal gold instruments',
      'Automatic upload of test data to the cloud with standard electronic test reports',
      'Hundreds of indicators covering pesticide and veterinary drug residues, illegal additives and mycotoxins',
      'Standardised turnkey laboratory construction and professional skills training',
    ],
    steps: ['Scenario survey', 'Laboratory and instrument selection', 'Standard operating training', 'Real-time test data aggregation', 'Closed-loop handling of non-conforming products'],
    sections: [
      { heading: 'Turnkey rapid-testing laboratory construction', text: 'We provide an integrated laboratory package covering planning and design, instrument selection, reagent and consumable matching and standard operating procedures for front-line supervision stations and food producers and distributors. Equipment includes full-spectrum food safety analysers, quantitative mycotoxin analysers and multi-parameter water quality analysers to support routine high-quality screening across a district.' },
      { heading: 'Instant data connectivity and dynamic disclosure', text: 'Every testing device has a built-in wireless communication module, so results are encrypted and synchronised automatically to the market supervision data platform or a public display once testing is complete—tested means uploaded, abnormal means alerting, and results are traceable. For samples that screen positive, the system automatically generates a confirmatory sampling work order for standard follow-up.' },
      { heading: 'Full-lifecycle consumables and training support', text: 'We supply pre-prepared reagent kits and consumables for pesticide residues, clenbuterol, heavy metals and aquatic product residues. Professional engineers provide on-site training and online operating guidance so that front-line testers sample correctly and interpret results accurately, making rapid testing a solid line of defence for food safety.' },
    ],
  },
  'agricultural-enforcement': {
    subtitle: 'Connecting production records, on-site testing and digital enforcement work.',
    description: 'The integrated digital agriculture solution builds a full-chain supervision model from an integrated enforcement platform, agricultural investigation and evidence kits and matched rapid-testing equipment for agricultural inputs and products: records in the field, supervision of inputs, equipment on site and traceable quality and safety.',
    audience: 'Integrated agricultural enforcement departments, agriculture and rural affairs bureaux, modern agricultural demonstration parks and farming operators',
    painPoints: [
      'Farming operators are dispersed and operation records remain largely on paper',
      'Counterfeit input control lacks portable equipment to quickly identify fake fertiliser or banned pesticides',
      'Enforcement documents are cumbersome and evidence collection lacks standard digital solidification',
      'Implementing the edible agricultural product certificate is difficult without convenient one-product-one-code tools',
    ],
    benefits: [
      'Electronic production records and a closed-loop agricultural big-data supervision model',
      'Portable enforcement kit for immediate on-site pesticide residue screening',
      'One-tap edible agricultural product certificate (one product, one code) from a mobile device',
      'Fully online enforcement documents for standardised, transparent case handling',
    ],
    steps: ['Operator ledger aggregation', 'Input and production patrol', 'On-site rapid screening', 'Online enforcement solidification', 'Certificate coding and traceability'],
    sections: [
      { heading: 'Full-chain digital supervision model', text: 'The system connects a web management platform, an Android enforcement app, a WeChat account for farmers and a mini-program into a digital closed loop covering the whole production process. Operator information is aggregated, plot trajectories are captured with high precision and input stock movements are tracked in real time, giving agriculture and rural affairs departments macro statistics and a basis for decisions.' },
      { heading: 'Mobile enforcement and standardised investigation equipment', text: 'For input counterfeiting control and field patrols we provide the AGR-E10S agricultural enforcement investigation kit and portable pesticide and veterinary drug residue analysers. Body-worn audio and video recorders, thermal document printers, rapid-testing modules and evidence tools are integrated so that every officer can sample on site, screen immediately, sign electronically and keep a full record.' },
      { heading: 'Edible agricultural product certificate traceability', text: 'Following the Ministry of Agriculture and Rural Affairs’ national trial of the edible agricultural product certificate system, farmers and enterprises complete information on a mobile device and print a certificate with an anti-counterfeit traceability QR code on site. Consumers can scan the code to check origin, operation records and rapid-testing results, connecting field to table.' },
    ],
  },
  'industrial-monitoring': {
    subtitle: 'Bringing high-precision online monitoring into real working conditions.',
    description: 'For continuous industrial water analysis, real-time NIR moisture analysis, breath mass spectrometry and VOC emission monitoring, we provide highly stable hardware, environmental compensation algorithms and system integration discussions for stable operation in demanding industrial environments.',
    audience: 'Chemical parks, pharmaceutical manufacturers, water treatment plants, industrial process control teams and research laboratories',
    painPoints: [
      'Industrial sites involve high temperature, strong vibration, electromagnetic interference and dust',
      'Laboratory methods cannot meet the speed required for continuous high-throughput line control',
      'Trace component absorbance signals are weak and easily masked by background noise and light-source drift',
      'Conventional online instruments require cumbersome calibration and maintenance, and downtime is costly',
    ],
    benefits: [
      'Highly stable fixed-grating optics with long-life light sources',
      'Dual-wavelength reference calibration that removes ambient light and temperature drift in real time',
      'Industrial explosion-proof and sealed design supporting 24/7 unattended operation',
      'Modular standard industrial bus interfaces for easy connection to plant DCS systems',
    ],
    steps: ['Working-condition assessment', 'Optical and method validation', 'Explosion protection and interface integration', 'Commissioning and calibration testing', 'Long-term operation and maintenance'],
    sections: [
      { heading: 'Continuous online NIR moisture analysis', text: 'For process optimisation in chemicals, pharmaceuticals, tobacco and lithium batteries, we offer the ZHZIR-OL-Pro online NIR spectrometer. It uses a large-spot non-contact optical architecture with built-in diffuse-reflectance reference material and a wavelength calibration light source. Optical chopping and lock-in amplification remove signal drift from ambient light and material temperature change, delivering millisecond-level moisture calculation.' },
      { heading: 'Highly sensitive TOF-MS online monitoring', text: 'Using PTR-TOF MS and UVP-TOF MS technology, the solution provides continuous monitoring with an extremely wide dynamic range and high spatio-temporal resolution for hydrogen production, storage and transport and industrial VOC emissions. Trace volatile organic compounds and characteristic markers are captured quickly, supporting process optimisation and safety response.' },
      { heading: 'Verify first, deploy second', text: 'Industrial projects must fit local conditions. Our engineers work on the production line, studying material properties, flow rate, range and interface requirements and running preliminary technical validation and simulation tests so that the delivered online monitoring system provides long-term stability and high measurement repeatability.' },
    ],
  },
  'testing-equipment': {
    subtitle: 'Matching every precision instrument to the right field scenario.',
    description: 'The product matrix covers Raman spectroscopy, full-spectrum spectrophotometers, microfluidic nucleic acid multiplex testing, X-ray fluorescence (XRF) and portable physicochemical rapid-testing instruments, with modular selection and full-lifecycle service.',
    audience: 'Third-party testing institutions, corporate quality control laboratories, front-line rapid-testing stations and teaching and research units',
    painPoints: [
      'A crowded market with many technical routes makes comparison and selection costly',
      'Instruments, sample preparation methods and consumables are easily mismatched, leaving equipment idle',
      'Complex operation without standard training makes it hard for non-specialists to master the equipment',
      'After-sales repair and periodic calibration lack long-term technical response guarantees',
    ],
    benefits: [
      'Intelligent recommendation of the most suitable combination by test target and usage frequency',
      'Standard curves and method libraries delivered with the instrument for immediate use',
      'Consumable compatibility strictly cross-validated to avoid false positives and false negatives',
      'Nationwide local training, delivery and rapid technical response network',
    ],
    steps: ['Confirm the indicator list', 'Match instrument principle and parameters', 'On-site reagent and consumable trial', 'Delivery and standardised training', 'Periodic inspection and calibration'],
    sections: [
      { heading: 'Full-spectrum product matrix across technology routes', text: 'From handheld single-operator devices such as the AGR-F600 and EFD-F600 to benchtop multi-channel full-spectrum instruments such as the EFD-F1560 and ZHZ-BD855, ZHZ Tech offers a complete range covering molecular spectroscopy, electrochemistry, immunochromatography and microfluidics to match different testing throughput and budgets.' },
      { heading: 'Full lifecycle attention and ease of use', text: 'What matters is performance in the field. Every rapid-testing instrument is ergonomically optimised with graphical guided interaction and preset national and industry judgement thresholds. Operators simply follow the prompts and the instrument reports a result automatically, greatly reducing manual error.' },
      { heading: 'Standard consumables and quality control', text: 'Beyond the instrument itself we supply validated reagent kits, sample preparation and extraction consumables and quality control standards. All delivered instruments support standard metrological verification, so results are authoritative and verifiable.' },
    ],
  },
  'custom-development': {
    subtitle: 'Digital systems that adapt to real business, not business that adapts to systems.',
    description: 'With full-stack software architecture and IoT hardware development capability, we turn industry supervision processes, AI-assisted analysis and cross-platform data flow into reliable delivery: business flows, permission boundaries and device interfaces designed around your work.',
    audience: 'Organisations with specialised supervision processes, bespoke device connectivity or command-centre requirements',
    painPoints: [
      'Off-the-shelf software cannot meet the approval flows and permission isolation required by government and enterprise users',
      'Heterogeneous device protocols and data silos prevent centralised monitoring',
      'Traditional outsourcing takes too long, and vendors who understand software but not instruments make acceptance difficult',
      'AI is heavily hyped but lacks practical scenarios in on-site case work',
    ],
    benefits: [
      'In-depth process research and tailored roles and permission boundaries',
      'High-speed device data access supporting mainstream industrial and IoT protocols',
      'Microservice modular architecture with smooth extensibility for future upgrades',
      'Strict staged prototype validation and agile delivery',
    ],
    steps: ['Business process research', 'Data interaction prototype', 'Software and hardware interface integration', 'Sandbox trial and stress testing', 'Final acceptance and operations'],
    sections: [
      { heading: 'Software and intelligent hardware in one', text: 'ZHZ Tech has experience both in instrument sensor communication and in high-concurrency distributed software platforms. Offline Android field apps, lightweight WeChat mini-programs and high-fidelity web command dashboards all achieve second-level data aggregation and command dispatch, removing the digital divide between devices and software systems.' },
      { heading: 'AI agents combined with domain knowledge graphs', text: 'Combining industry regulations, case documents and physicochemical testing knowledge graphs, we develop AI assistance modules for specific business scenarios. They provide intelligent prompts and risk flags in enforcement, certificate review and anomaly screening while keeping rigorous human review, so the system stays legally sound and compliant.' },
      { heading: 'Clear boundaries and verifiable staged delivery', text: 'Before implementation we agree the function list, data input and output specifications and acceptance cases with the customer, then deliver in agile iterations. Code follows industry security standards and supports autonomous local private-cloud deployment and domestic IT-application-innovation environments.' },
    ],
  },
  'breath-mass-spectrometry': {
    subtitle: 'Ultra-sensitive, non-invasive on-site screening of VOCs in exhaled breath using time-of-flight mass spectrometry.',
    description: 'Using the PTR-TOF MS6000 and UVP-TOF MS2000 LITE real-time online monitoring mass spectrometers, we detect trace volatile organic compounds (VOCs) and drug metabolites in exhaled breath for a completely non-invasive, high-specificity on-site screening solution with results in minutes.',
    audience: 'Anti-drug squads, traffic police units, rehabilitation centres, forensic toxicology laboratories and early disease screening centres',
    painPoints: [
      'Urine and blood sampling is invasive, meets resistance and is prone to cheating or contamination',
      'On-site screening takes too long for large-scale dynamic screening at road checkpoints or entertainment venues',
      'Trace metabolites of new synthetic drugs are at very low concentrations, and conventional colloidal gold strips lack sensitivity and specificity',
      'Temperature, humidity and complex background gases in the field cause severe baseline drift in conventional analysers',
    ],
    benefits: [
      'Completely non-invasive sampling: the subject simply breathes normally, avoiding intrusive procedures and sampling fraud',
      'Results in minutes: breath mass spectrometry provides qualitative and quantitative results within minutes to support rapid enforcement decisions',
      'Ultra-high sensitivity and specificity: detection of VOCs at pptv to ppbv levels and accurate identification of trace markers of new drugs',
      'Patented environment-adaptive ion source: stable operation under high temperature, high humidity or complex pressure conditions',
    ],
    steps: ['Contact-free breath sampling', 'Soft ionisation introduction', 'High-resolution time-of-flight separation', 'Cloud comparison of mass spectral fingerprints', 'Screening report in seconds'],
    sections: [
      { heading: 'How breath analysis works', text: 'Exhaled breath contains thousands of endogenous and exogenous volatile organic compounds. When a person takes a specific drug or develops a pathological change, metabolites cross the alveolar-capillary barrier into exhaled breath. Using PTR-TOF MS (proton transfer reaction time-of-flight mass spectrometry) and UVP-TOF MS (ultraviolet photoionisation TOF-MS), the solution offers soft ionisation, few fragment ions, high mass resolution and ultra-high sensitivity with direct injection and no complex sample preparation.' },
      { heading: 'Four core advantages in practice', text: '1. Non-invasive and well accepted: no urine or blood samples, safe and civilised operation, higher cooperation and much lower risk of confrontation.\n2. Fast, high-throughput field enforcement: a sample is injected and its full spectrum interpreted within minutes, suiting high-throughput situations such as holiday road checkpoints and late-night venue inspections.\n3. Very low false positive and missed detection rates: high-resolution accurate mass measurement and a dedicated drug metabolite library identify synthetic cannabinoids, methamphetamine, ketamine and other controlled substances at the molecular level.\n4. Robust environmental adaptation: the patented environment-adaptive ion source compensates automatically for temperature and humidity changes, supporting vehicle patrols and rapid deployment in field shelters.' },
      { heading: 'Typical field applications', text: '• Roadside drug-driving screening with traffic police, using breath sampling for rapid first-line testing.\n• Dynamic monitoring in rehabilitation centres, with periodic non-invasive breath testing to track abstinence and relapse.\n• Forensic identification and toxicology, providing objective breath metabolite evidence for complex drug cases.\n• Extension to early screening: the same breath mass spectrometry platform supports collaborative research on breath markers for lung cancer, gastric cancer and other tumours.' },
    ],
  },
  'near-infrared-moisture': {
    subtitle: 'Built for continuous industrial online monitoring: fixed grating with lock-in amplification for fast, non-contact process optimisation.',
    description: 'The ZHZIR-OL-Pro online NIR spectrometer is designed for demanding production lines. A long-life, highly stable tungsten source, fixed grating and cooled single-wavelength InGaAs detector combine with optical chopping and lock-in amplification to provide real-time, high-precision analysis that resists lighting interference and simplifies calibration and modelling.',
    audience: 'Biological fermentation, fine chemicals, pharmaceuticals, tobacco processing, lithium battery materials and advanced agricultural processing',
    painPoints: [
      'Traditional oven methods take hours and cannot guide real-time parameter control in dynamic production',
      'The effective diffuse-reflectance path is extremely short, so low-moisture samples (0.01%) produce very weak absorbance that is easily buried in detector noise',
      'Strong stray light, machine vibration and rapid material temperature change cause baseline drift in conventional NIR instruments',
      'Conventional chemometric models need hundreds of representative samples and are tedious to maintain, and companies lack specialist staff',
    ],
    benefits: [
      'Cooled single-wavelength InGaAs hardware with ultra-low noise equivalent power for a high signal-to-noise ratio at tiny absorbance',
      'Optical chopping and lock-in amplification that physically remove interference from workshop lighting and sample temperature change',
      'Dual-wavelength reference system for real-time calibration of source attenuation and surface scattering deviations',
      'Simplified calibration and modelling: a few calibration samples are enough to build a high-precision model',
    ],
    steps: ['Non-contact probe focusing', 'Multi-wavelength continuous diffuse-reflectance scanning', 'Dual-wavelength reference calibration', 'Lock-in amplification analysis', '4-20 mA / industrial bus upload to PLC'],
    sections: [
      { heading: 'Pushing the limits of weak diffuse-reflectance signals', text: 'On solid or turbid samples the effective diffuse-reflectance path is only tens to hundreds of micrometres, so a small moisture change such as 0.01% produces a very weak absorbance change. The ZHZIR-OL-Pro uses a special cooled indium gallium arsenide (InGaAs) detector to reduce thermal noise, combined with a fixed-grating structure that removes wear and wavelength drift from moving parts for industrial-grade 24/7 stability.' },
      { heading: 'Optical chopping and lock-in amplification', text: 'Industrial sites inevitably have lighting interference and material heating or cooling. A high-speed precision optical chopper in the optical path modulates the measurement light at a specific carrier frequency, and a high-performance lock-in amplifier extracts the in-phase signal at the same frequency, physically blocking unmodulated ambient stray light. A diffuse-reflectance reference plate and calibration source verify wavelength and intensity between measurements.' },
      { heading: 'Four industrial monitoring applications', text: '• Biological and microbial fermentation: real-time monitoring of fermentation broth and intermediate liquids for amino nitrogen (AN), reducing sugar and total sugar, precursors, metabolites and cell concentration (OD).\n• Amino acids and synthetic biology: online monitoring of amino acid purity and trace protein residues in reaction liquids.\n• Tobacco primary processing: real-time determination of leaf moisture, nicotine, total sugar, reducing sugar and total nitrogen on high-speed conveyor belts.\n• Lithium battery materials and polymers: online monitoring of precursor slurry moisture and polymerisation degree indicators.' },
    ],
  },
  'fire-investigation': {
    subtitle: 'Portable gas chromatography and photoionisation PID technology to locate the origin and trace accelerant residue quickly.',
    description: 'Addressing harsh fire scenes and complex combustion residue matrices, we provide an integrated equipment system for rapid on-site screening of trace accelerants such as petrol, diesel and thinners, precise packaging and extraction of suspect evidence and comprehensive determination of fire cause.',
    audience: 'Fire investigation units of fire and rescue brigades, forest fire services, police forensic fire investigators and accident safety appraisal bodies',
    painPoints: [
      'High temperature, standing water and soot at fire scenes make conventional laboratory instruments unusable on site',
      'Accelerants volatilise heavily after burning and water spray, leaving very low residue concentrations that are easily lost',
      'Pyrolysis of wood, plastics and asphalt produces many aromatic impurities that cause frequent false alarms in conventional gas sensors',
      'Evidence collection lacks full-process imaging and spatio-temporal records, making court cross-examination difficult',
    ],
    benefits: [
      'Portable, explosion-proof and shock-resistant: light and drop-resistant with dust and water protection so investigators in protective suits can carry it into debris',
      'Highly selective trace screening: distinguishes pyrolysis hydrocarbons from deliberately added petrol, diesel and solvent naphtha',
      'PID combined with micro gas chromatography: wide-range tracing and location of the origin, confirmed by chromatographic retention time',
      'Standardised fire investigation electronic evidence chain: positioning, panoramic imaging, electronic tag binding and sealing records',
    ],
    steps: ['Perimeter safety assessment', 'PID tracing of suspect concentration zones', 'Portable chromatographic qualitative analysis', 'Standardised sampling and sealing', 'On-site investigation technical report'],
    sections: [
      { heading: 'On-site tracing and confirmation of trace accelerants', text: 'The first task in fire investigation is to find the origin and rule out arson. Our solution combines a wide-range, highly sensitive photoionisation detector (PID) with a micro portable gas chromatograph: investigators scan along the base of debris, wall corners or carpet remnants to sense VOC concentration gradients, then sample by headspace micro-extraction at peak points and use retention-time peaks within minutes to determine whether petrol, diesel or similar accelerant residue is present.' },
      { heading: 'Engineered for heat, humidity and harsh conditions', text: 'Fire scenes often involve standing water, mud and residual heat radiation, so the equipment uses an aviation-grade protective housing with dedicated water and dust filters in the gas path. A high-capacity low-temperature lithium battery supports eight hours of intensive field work, and an extended wear-resistant probe reaches into gaps, drains and deep furniture debris for safe, deep sampling.' },
      { heading: 'Supporting forensic appraisal and liability determination', text: 'Any positive or suspect evidence found on site can be standardised using anti-static evidence bags, barrier containers and QR anti-counterfeit seals. Records and geotagged photographs are encrypted and transmitted in real time to the brigade command terminal, providing an irrefutable physical evidence chain for the fire cause determination report.' },
    ],
  },
  'photocatalytic-deodorization': {
    subtitle: 'Nano-composite photocatalytic mesh with UV excitation for efficient ambient-temperature decomposition of odorous gases.',
    description: 'For odorous gases and industrial volatile organic compounds (VOCs), an efficient nano titanium dioxide photocatalytic mesh combined with high-energy deep UV cracking mineralises hydrogen sulfide, ammonia and methyl mercaptan into carbon dioxide and water at ambient temperature and pressure, with real-time emission monitoring and energy-efficient operation.',
    audience: 'Modern large-scale farms, municipal waste transfer stations, wastewater treatment plants, coating workshops and fine chemical and pharmaceutical manufacturers',
    painPoints: [
      'Activated carbon saturates quickly and hazardous spent carbon must be replaced frequently, keeping disposal costs high',
      'Low-temperature plasma can produce sparks and carries explosion risk in waste gas containing flammable solvents',
      'Ozone oxidation reacts slowly, and residual ozone discharged to atmosphere causes complaints from nearby residents',
      'Biological deodorisation needs large areas and long start-up culture periods and is very sensitive to inlet temperature, humidity and load shocks',
    ],
    benefits: [
      'Efficient green degradation at ambient temperature and pressure with no arc or open flame, giving inherently high safety',
      'Nano-composite noble-metal modified photocatalytic mesh: a much wider absorption spectrum and several times the quantum efficiency, without catalyst shedding',
      'Zero hazardous waste and a very long service life: the catalyst is not consumed and only needs periodic water washing, with no disposal cost',
      'Closed-loop tail gas monitoring: integrated H₂S, NH₃ or total VOC sensors adjust UV lamp power intelligently according to inlet concentration',
    ],
    steps: ['Waste gas collection with pre-dust removal and cooling', 'UV photolysis generating high-energy radicals', 'Deep mineralisation on the nano photocatalytic mesh', 'Online sensors verify compliance', 'Odourless high-level discharge'],
    sections: [
      { heading: 'How nano photocatalytic mineralisation works', text: 'When UV light at a specific wavelength strikes the nano-composite titanium dioxide (TiO₂) surface, electrons in the valence band are excited to the conduction band, generating strongly oxidising electron-hole pairs (e⁻/h⁺). Holes react with water molecules or surface hydroxyl groups to form hydroxyl radicals (·OH) with an extremely high potential of 2.8 eV, while photo-generated electrons react with oxygen to form superoxide anions (·O₂⁻). These highly reactive radicals break the covalent bonds of odorous molecules such as hydrogen sulfide (H₂S), ammonia (NH₃), trimethylamine, methyl mercaptan and styrene, ultimately decomposing them into harmless CO₂, H₂O, SO₄²⁻ and NO₃⁻ without releasing intermediate odorous by-products.' },
      { heading: 'Industrial modular customisation and inherent safety', text: 'The equipment uses an acid and alkali resistant 304 stainless steel duct housing with explosion-proof electrical components and no high-voltage discharge electrodes inside, suiting flammable and explosive gas conditions in chemical plants. The modular drawer-style filter design simplifies routine maintenance and cleaning. System pressure drop is very low (typically under 200 Pa), so it can be connected in series to an existing exhaust main without major modification of the fan and ductwork.' },
      { heading: 'Low energy consumption across the lifecycle', text: 'Compared with regenerative thermal oxidation (RTO), which consumes tens of thousands of yuan of natural gas plus activated carbon replacement, the photocatalytic deodorisation system consumes only a small amount of electricity for high-efficiency UV lamps. With intelligent variable-frequency control the lamp power is reduced automatically at night or at low concentration, allowing companies to meet emission compliance while substantially cutting environmental operating costs.' },
    ],
  },
}
