/** 新闻洞察类文章的英文内容（B4 批次）。 */
export type ArticleEn = {
  description?: string
  sections?: { heading?: string; text: string }[]
}

export const articleEn: Record<string, ArticleEn> = {
  'shanghai-fair-forensic-system': {
    description: 'ZHZ Tech presented its in-house EFD-F-Pro trace evidence workstation and spectroscopy instruments at the China (Shanghai) International Technology Fair, drawing wide interest from the public security and security-screening sectors.',
    sections: [
      { heading: 'A showcase of frontier technology', text: 'As one of China’s highest-level technology trade fairs, the China (Shanghai) International Technology Fair brings together leading technology from home and abroad. Xiamen Zhonghezhong Technology was invited to exhibit, presenting an equipment system for on-site rapid testing and evidence recording based on digital public security and modern forensic technology.' },
      { heading: 'The EFD-F-Pro becomes the focus of the fair', text: 'On site, the EFD-F-Pro trace evidence workstation attracted many police users, research institute experts and industry visitors. The instrument integrates Raman spectroscopy, new-generation spectrophotometry, a colloidal gold module and environmental gas and radiation detection inside a rugged, portable, three-proof case. It screens drug metabolites, illegal additives in health products and toxic chemicals on site in minutes—effectively bringing a mobile laboratory to the crime scene.' },
      { heading: 'Continuing technology breakthroughs through collaboration', text: 'The company’s leadership said ZHZ Tech will continue to work with the CAS Xiamen Institute of Rare Earth Materials and other institutions, keep close to front-line requirements and deepen work on high spatio-temporal resolution and miniaturised spectroscopy, contributing self-developed instruments to the modernisation of public security and food-drug-environment enforcement.' },
    ],
  },
  'hubei-pesticide-joint-inspection': {
    description: 'The Hubei agricultural enforcement bureau organised technical staff from across the province to use ZHZ Tech portable pesticide testing equipment for a special campaign across agricultural input markets, strengthening the source line of defence for agricultural product quality.',
    sections: [
      { heading: 'A dedicated rapid-testing campaign begins', text: 'Spring cultivation and summer management are the golden season for agricultural production and also a period when counterfeit inputs are most likely to be sold illegally. The Hubei integrated agricultural enforcement bureau and ZHZ Tech’s technical service team carried out a three-tier joint campaign against hidden pesticide additives in key wholesale markets and rural outlets across the province.' },
      { heading: 'Technology strengthens front-line deterrence', text: 'At the campaign sites, officers used ZHZ Tech portable analysers for pesticide residues and active ingredients, completing first-line screening of suspect products in about ten minutes. Products suspected of containing hidden prohibited components were sealed immediately and transferred to accredited laboratories for confirmation, preventing non-conforming pesticides from reaching farmland.' },
      { heading: 'Learning through cases builds front-line capability', text: 'The campaign doubled as practical field training. ZHZ Tech engineers followed the process, helping officers master sampling, extraction, loading and instrument interpretation, improving their practical ability to uncover concealed illegal activity.' },
    ],
  },
  'ningxia-law-enforcement-demonstration': {
    description: 'As Ningxia Hui Autonomous Region advanced its national model agricultural enforcement units, ZHZ Tech provided standardised mobile enforcement kits and practical skills training to support front-line enforcement modernisation.',
    sections: [
      { heading: 'Model-unit creation upgrades enforcement equipment', text: 'The Ningxia agriculture and rural affairs department placed strong emphasis on creating model agricultural enforcement units. Addressing weak points such as incomplete enforcement toolkits and limited investigation capability, the region rolled out standardised enforcement equipment across its units.' },
      { heading: 'Standardised kits deployed across the region', text: 'The AGR-E10S agricultural enforcement investigation and evidence kit developed by ZHZ Tech became standard equipment for several demonstration counties and districts. Its well-organised, highly integrated case meets evidence-collection needs in scenarios involving pesticides, veterinary drugs, seeds, fertiliser and livestock slaughter, solving the problem of officers carrying scattered tools and overlooking evidence in the field.' },
      { heading: 'Clear results in model units and standardised case work', text: 'After the equipment upgrade and systematic training, demonstration units in several counties recorded significant improvements in the standardisation of documents and the effectiveness of on-site investigation, and several agricultural cases were handled quickly—providing practical Ningxia experience for the national reform of integrated agricultural enforcement.' },
    ],
  },
  'yushu-public-security-training': {
    description: 'ZHZ Tech experts were invited to Yushu, Qinghai, to train police food-drug-environment specialists in the theory and practical use of on-site rapid testing equipment.',
    sections: [
      { heading: 'High-standard police training on the plateau', text: 'To strengthen the ability of officers in the high-altitude Qinghai-Tibet plateau to combat food, drug and environmental crime, the Yushu Tibetan Autonomous Prefecture public security bureau held a capability-building programme for food-drug-environment specialists. ZHZ Tech was invited as a technical support unit and sent experienced engineers to teach.' },
      { heading: 'Rapid-testing training adapted to plateau conditions', text: 'The training covered the effect of high altitude and cold on instrument optics and reagent reactions. Using a model of theory and regulation teaching, instrument disassembly and blind testing of real cases, participants practised rapid calibration, sampling and analysis with portable Raman spectrometers and full-spectrum food safety analysers in low-temperature conditions.' },
      { heading: 'Technology protects the Sanjiangyuan ecology and public safety', text: 'Participants found the training highly practical and directly relevant to front-line case work. Through practical assessment, all trainees became proficient in the standard use of rapid-testing equipment, providing strong technical support for protecting the Sanjiangyuan ecological barrier and local food safety.' },
    ],
  },
  'shigatse-food-safety-training': {
    description: 'The ZHZ Tech team travelled to Shigatse, Tibet, to train market supervision officers and market rapid-testing staff in food safety testing practice and to verify and calibrate their instruments.',
    sections: [
      { heading: 'Food safety technology on the frontier', text: 'To improve first-line food safety screening across its jurisdiction, the Shigatse market supervision bureau held a city-wide food rapid-testing training programme. As a supplier of rapid-testing instruments, ZHZ Tech supported the programme and sent an experienced application expert to guide it.' },
      { heading: 'Hands-on practice of high-frequency tests', text: 'The training focused on key settings such as wholesale markets, large supermarkets and school canteens, with hands-on teaching of high-frequency tests: organophosphate and carbamate pesticide residues in produce, malachite green and nitrofuran metabolites in aquatic products, clenbuterol in meat products and acid value in edible oil. All station instruments were also inspected and calibrated.' },
      { heading: 'Building a permanent rapid-testing network on the frontier', text: 'Several days of training and assessment produced a group of staff who understand the technology, can operate it and can interpret results, supporting Shigatse’s shift from passive laboratory submission towards proactive immediate screening.' },
    ],
  },
  'blockchain-agricultural-traceability': {
    description: 'Combining the tamper-resistant properties of a distributed ledger with the edible agricultural product certificate system, ZHZ Tech has built a genuinely trustworthy one-product-one-code quality traceability chain.',
    sections: [
      { heading: 'The weakness of current traceability', text: 'As the edible agricultural product certificate system is rolled out, many certificate QR codes in the market lead only to a static web page, and production records and test data can be altered afterwards, leaving consumers and buyers with limited confidence.' },
      { heading: 'Distributed records linked directly to devices', text: 'ZHZ Tech has introduced consortium blockchain ledger technology into its farm records platform. When a farmer records fertilising or spraying, or an operator completes a rapid residue test on site, the data is recorded with an encrypted hash the moment it is generated, making later modification impossible. The certificate printing terminal calls the on-chain hash directly to produce a unique dynamic verification QR code.' },
      { heading: 'Building a trustworthy digital agriculture ecosystem', text: 'Every agricultural product certificate becomes a digital identity with evidentiary value. This protects the brand value of trustworthy producers and gives government supervisors a reliable, penetrating traceability tool.' },
    ],
  },
  'equipment-selection': {
    description: 'From test targets and method conditions to working environment, data management and ongoing service—establishing a clear, scientific basis for selecting precision instruments.',
    sections: [
      { heading: '01 Define the exact targets and indicators', text: 'Turn “we need a rapid-testing device” into a specific sample matrix (vegetables, meat, water, powder), target substance and detection limit. Raman spectroscopy suits rapid qualitative identification of pure substances and characteristic fingerprints, spectrophotometers suit routine quantitative pesticide residue testing, and colloidal gold analysers suit trace screening of veterinary drug residues and illegal additives. The boundaries of different methods should not be confused.' },
      { heading: '02 Confirm the method and sample preparation requirements', text: 'Many users focus only on instrument reading time and overlook the time and consumables needed for grinding, centrifuging, extraction and loading. When comparing specifications, the complexity of sample preparation and the environmental requirements must be assessed at the same time.' },
      { heading: '03 Assess the working environment and usage frequency', text: 'Decide whether the instrument will be used in a fixed laboratory, in a vehicle or carried by officers to fields and corners. Field use requires attention to battery life, screen readability in bright light, water and dust protection, and portability.' },
      { heading: '04 Clarify data flow and system integration', text: 'Agree which fields a test record must retain (time, operator, location, raw absorbance curves and so on), whether it must connect to an existing supervision platform over a private network, and the report export format and tamper protection mechanism.' },
      { heading: '05 Calculate the full cost of use and support', text: 'Beyond the purchase price, include the cost per test of dedicated reagent kits, their shelf life, periodic calibration and the response time of the manufacturer’s local engineers in the overall assessment.' },
    ],
  },
  'screening-and-verification': {
    description: 'Linking on-site samples and rapid screening records rigorously with statutory laboratory confirmation, so that rapid testing genuinely serves lawful case handling and precise supervision.',
    sections: [
      { heading: 'Retain complete on-site information', text: 'Under standard operating procedures a rapid test must record more than a final number: sample batch, sampling location, test method batch, instrument serial number, the operator’s electronic signature and on-site audio and video records must be preserved together, avoiding isolated data that cannot be verified.' },
      { heading: 'Understand the legal limits of screening results', text: 'Rapid testing is a screening activity: it locks onto suspect leads quickly at high throughput and low cost. When a result is positive or borderline, statutory administrative procedure should be followed, the sample should be registered and preserved, and a reserve sample should be sent without delay to a nationally accredited laboratory for confirmation.' },
      { heading: 'Turn an abnormal result into a closed-loop work order', text: 'A modern management system should generate a follow-up work order automatically when abnormal data appears, specifying the responsible officer, review deadline and archiving of the outcome, forming a complete and traceable record.' },
    ],
  },
  'connected-data': {
    description: 'An IoT data interface is only the starting point. Unified field definitions, access control and business states are what let device data support the whole management workflow.',
    sections: [
      { heading: 'Start with data semantics and units', text: 'The same physicochemical indicator may appear with different units across manufacturers (mg/kg versus ppm), different versions of a limit standard or different precision. Before connecting devices, a unified data dictionary and coding rules must be established.' },
      { heading: 'Fine-grained roles and data permissions', text: 'Access rights must be separated clearly for sampling staff, testers, reviewers, brigade leaders and the public. Case-sensitive data and personal information require de-identification so that data can circulate securely.' },
      { heading: 'Keep automation and human review in balance', text: 'An intelligent system can automate data collection, comparison and preliminary risk grading, but major administrative penalties and criminal case filing must always retain professional review and confirmation, keeping algorithmic support and legal compliance in step.' },
    ],
  },
  'breath-cancer-screening': {
    description: 'How trace VOCs in exhaled breath can serve as disease biomarkers, opening the way to completely non-invasive early screening for malignant tumours.',
    sections: [
      { heading: 'The “fingerprint” code in exhaled breath', text: 'Hippocrates judged disease by observing the smell of a patient’s breath. With modern trace mass spectrometry, scientists have found thousands of volatile organic compounds (VOCs) in exhaled breath. When tissue becomes malignant or metabolism changes, lipid peroxidation, glycolysis and gut microbiome disturbance release characteristic alkanes, aldehydes, ketones and aromatic molecules. These trace metabolites travel through the bloodstream into the alveoli and out into exhaled breath, forming a characteristic disease fingerprint.' },
      { heading: 'Advantages over conventional screening and imaging', text: 'Conventional tumour screening such as low-dose spiral CT involves radiation exposure and false positives, while endoscopy and biopsy are invasive with poor tolerance and low compliance. Breath testing is completely non-invasive, painless and radiation-free: the subject simply breathes deeply into a sampling tube and analysis begins within minutes. This is transformative for population-wide early screening and regular dynamic follow-up of high-risk groups.' },
      { heading: 'Time-of-flight mass spectrometry combined with AI pattern recognition', text: 'Because exhaled breath is humid and markers are extremely dilute (typically pptv to ppbv), conventional GC-MS requires heavy cold-trap concentration and desorption and takes over half an hour per sample. The PTR-TOF MS used by ZHZ Tech allows direct real-time injection without enrichment. Combined with machine-learning algorithms that build high-dimensional fingerprint classification models for healthy people and lung or gastric cancer patients, preliminary clinical studies show encouraging sensitivity and specificity.' },
    ],
  },
  'breath-drug-detection': {
    description: 'How breath mass spectrometry can identify drug use and drug driving accurately within minutes, strengthening the technological line of defence in anti-drug work.',
    sections: [
      { heading: 'The practical difficulty of on-site drug screening', text: 'In anti-drug operations and roadside drug-driving checks, conventional urine and saliva strips face three problems. First, collecting urine at the roadside is impractical and provokes resistance. Second, new psychoactive substances such as synthetic cannabinoids and fentanyl analogues appear constantly, so antibody-based strips lag behind changes in molecular structure. Third, some users drink water or forge samples to pass the test.' },
      { heading: 'Second-level soft ionisation and accurate mass matching', text: 'Breath mass spectrometry uses vacuum ultraviolet photoionisation (UVP) or proton transfer soft ionisation to ionise trace parent drug molecules and metabolites (such as the characteristic methamphetamine ion peak) efficiently, giving strong molecular ion peaks with few fragments. High-resolution time-of-flight mass spectrometry separates ions in microseconds and matches them against a standard library at accurate mass (to three decimal places), removing false-positive interference at the physical level.' },
      { heading: 'From roadside screening to forensic identification', text: 'The vehicle-mounted and portable breath mass spectrometry systems include anti-cheating flow sensors and a thermal desorption interface. Sampling is triggered only when the exhaled volume and flow rate reach a compliant threshold, and the whole process is recorded with automatic video and electronic signature—giving officers a new tool that combines civilised enforcement with evidentiary rigour.' },
    ],
  },
  'nir-online-moisture-fermentation': {
    description: 'How optical chopping, lock-in amplification and reference wavelength self-calibration are engineered into industrial online NIR analysis.',
    sections: [
      { heading: 'The traditional bottleneck in fermentation analysis', text: 'In submerged fermentation for antibiotics, enzymes and amino acids, conditions inside the vessel change constantly: mycelial growth, bubble disturbance, stirring vortices and rising product concentration. Traditional offline sampling lags by hours and can miss the right moment for feeding or harvesting, while sampling itself increases contamination risk.' },
      { heading: 'Multiple optical self-calibration blocks matrix drift', text: 'The ZHZIR-OL-Pro online NIR spectrometer uses a non-contact diffuse-reflectance optical design. To overcome surface reflection fluctuation caused by foam and stirring, the system introduces a dual reference wavelength compensation algorithm: one reference monitors small fluctuations in source intensity and the other monitors changes in the surface scattering properties of the material, so that non-characteristic fluctuations are removed by differential calculation.' },
      { heading: 'Lock-in amplification captures weak signals under strong background light', text: 'Workshop lighting is complex and diffuse-reflectance light is weak. Precision optical chopping modulates the measurement light so that the detector amplifies only the signal at a specific frequency, filtering 50 Hz mains lighting and ambient light by more than 99.9%. With a simplified calibration algorithm, users need only 5–10 representative validation samples before going into production monitoring, greatly lowering the barrier to industrial NIR deployment.' },
    ],
  },
  'fire-investigation-accelerant': {
    description: 'How trace accelerant residue is traced and confirmed among debris and complex pyrolysis products at fire scenes.',
    sections: [
      { heading: 'Capturing the clues in fire debris', text: 'After a fire is extinguished the scene is usually heavily charred, waterlogged and disordered. In arson cases the perpetrator often uses petrol, diesel or paint thinner. High temperatures and high-pressure water spray consume or wash away most of the liquid, leaving only tiny amounts of characteristic components in floor gaps, concrete cracks or the backing of carpet.' },
      { heading: 'Wide-range PID scanning and gradient location', text: 'Investigators use handheld high-sensitivity photoionisation detectors (PID) to scan a grid over the likely spread path and heavily charred areas. The PID sensor responds to volatile aromatic hydrocarbons in milliseconds, and a sharp rise in reading indicates abnormal concentration of organic volatiles, helping investigators identify the origin among hundreds or thousands of square metres of debris.' },
      { heading: 'Micro-chromatography separation and forensic evidence preservation', text: 'In the area located by PID, investigators take soil or coke pore gas with a portable headspace syringe and inject it into a micro gas chromatography column. Retention-time spectra distinguish the benzenes produced by ordinary plastic and wood combustion from the characteristic alkane double peak of petrol. Once confirmed, the sample is sealed in a puncture-resistant evidence bag with GPS coordinates and QR tracking, forming a solid evidence chain from scene to court.' },
    ],
  },
  'from-farm-to-table-safety': {
    description: 'Responding to the State Administration for Market Regulation’s call for full-chain sampling and stronger supervision, ZHZ Tech combines rapid-testing equipment with a digital platform to build a full-cycle food safety line of defence.',
    sections: [
      { heading: 'Food safety moves to full-chain, systematic supervision', text: 'In November 2025 the State Administration for Market Regulation stated at a press conference that food safety supervision is moving from traditional spot sampling towards systematic, precise and intelligent supervision covering the whole chain from farm to table. ZHZ Tech responds to this national direction by deeply integrating multi-parameter rapid-testing equipment with a digital management platform, building a complete loop between production origin and market entry.' },
      { heading: 'Supporting both origin and distribution', text: 'At the farming and breeding source, the farm records platform and portable pesticide and veterinary drug residue analysers deliver records at origin, testing at harvest and a certificate with one code per product. At wholesale markets, supermarkets and catering outlets, full-spectrum food safety analysers and mycotoxin analysers provide screening within minutes so that problem food does not enter, reach shelves or reach tables.' },
      { heading: 'A digital supervision platform for closed-loop risk handling', text: 'All front-line rapid-testing data is encrypted and aggregated through wireless IoT modules to a cloud supervision platform. A built-in AI risk model triggers alerts automatically when a region or category shows repeated anomalies and issues review work orders to officers, enabling traceability and immediate removal or destruction of problem food.' },
    ],
  },
  'school-canteen-26-smart-gates': {
    description: 'Every morning, from delivery and residue testing to meal sample retention: how ZHZ Tech digital technology closes the supervision gaps in school canteens.',
    sections: [
      { heading: 'Moving beyond manual supervision', text: 'Every morning delivery vans of fresh produce arrive at the school gate. From a cabbage or a piece of meat to the meal on a child’s tray, traditional canteens rely on handwritten records, self-reported morning checks and manual sample retention, which easily leave gaps. The ZHZ Tech smart canteen system establishes 26 digital checkpoints across procurement, acceptance, rapid testing, storage, processing and sample retention.' },
      { heading: 'Screen on arrival with full-spectrum rapid testing', text: 'When ingredients reach the acceptance area, staff sample and test vegetables for pesticide residues, meat for clenbuterol and aquatic products for antibiotic residues using the full-spectrum food safety analyser. The instrument reads absorbance and colloidal gold colour development automatically, and only passing batches are accepted. Test data is synchronised automatically to the municipal food safety platform and to a public display for parents.' },
      { heading: 'AI behaviour recognition and 48-hour smart sample retention', text: 'AI cameras in the kitchen raise alerts for missing masks, unauthorised smoking or improper clothing. A smart dual-temperature sample retention cabinet with high-precision temperature and humidity sensors and electronic weighing locks stores at least 125 g of each dish under seal with clear refrigeration records. Within 48 hours any anomaly can be traced back to the supplier and cooking team with one click.' },
    ],
  },
  'guangxi-police-exchange': {
    description: 'The ZHZ Tech team held in-depth discussions with the Guangxi Public Security Department’s environmental, food and drug crime investigation corps on on-site rapid testing and case management systems.',
    sections: [
      { heading: 'Deepening police-enterprise exchange', text: 'ZHZ Tech experts and management travelled to Nanning for a dedicated exchange with the environmental resources and food and drug crime investigation corps of the Guangxi Zhuang Autonomous Region Public Security Department. The two sides discussed the changing situation in food-drug-environment crime, rapid on-site identification of new toxic additives, investigation technology for illegal environmental discharge and digital case-handling support systems.' },
      { heading: 'Live demonstration of portable Raman and trace evidence equipment', text: 'At the meeting, ZHZ Tech engineers demonstrated the EFD-F-Pro portable trace evidence workstation and handheld Raman spectrometers. In simulated on-site tests on health products adulterated with prohibited drugs, precursor chemicals and heavy metals in industrial wastewater, the instruments won strong recognition from attending police experts for their fast peak response, accurate molecular fingerprint libraries and anti-interference algorithms.' },
      { heading: 'Advancing front-line deployment and smart enforcement', text: 'Corps leaders noted that front-line investigation urgently needs portable, accurate and rugged high-technology screening tools. Both sides agreed to deepen cooperation on building spectral libraries for new case samples and on practical training for officers in on-site investigation, jointly guarding the last line of defence for food, drug and environmental safety.' },
    ],
  },
  'lingqiu-food-safety-network': {
    description: 'Three rapid-testing rooms in key supermarkets, led by the Lingqiu market supervision bureau, are now open, bringing a convenient “test as you buy” digital supervision model to residents.',
    sections: [
      { heading: 'Rapid-testing rooms open in key supermarkets', text: 'In Lingqiu county, Shanxi, three high-standard food safety rapid-testing rooms opened at Wuzhou Storage, KEDU Huayue City store and Xinfadi fresh produce wholesale market. The rooms were planned by the Lingqiu market supervision bureau, with ZHZ Tech providing the full set of rapid-testing equipment, standardised testing benches and cloud management platform.' },
      { heading: 'Test as you buy, with dozens of routine indicators', text: 'The rooms are equipped with full-spectrum multi-parameter analysers, pesticide residue testers and edible oil acid value and peroxide value testers. After buying produce or meat, residents may bring samples to the room for free testing and learn within 15 minutes whether organophosphate residues, clenbuterol or formaldehyde exceed limits.' },
      { heading: 'Shared data sets a digital supervision example', text: 'Test data from each supermarket room is uploaded in real time to the Lingqiu smart market supervision cloud platform and displayed on screens at the supermarket entrance. When a non-conforming sample is found, the system locks the intake batch and starts removal and sealing procedures, providing a practical example of digital transformation in county-level food safety governance.' },
    ],
  },
}
