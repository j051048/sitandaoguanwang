import type { Product } from '@/payload-types'

type ProductEn = Partial<Pick<Product, 'description' | 'parameters' | 'sections'>>

// 农安系列多款产品共用同一批通用段落，英文表述在此统一，避免逐款出现措辞差异。
const agrAdvantages = 'Appearance design\n• Black sheet-metal housing: clean, robust and resistant to electromagnetic interference.\n• Integrated case design: easy to carry, ready to test as soon as the lid is opened.\n• Large touch screen balancing convenient operation and clear presentation.\nIntelligent software system\n• Multi-task control: several test items can run at the same time.\n• The software presents the standard operating procedure through video and text.\n• National standard values for each item are built in, so results can be compared and judged against them.\nModular functions\n• Configurable modules: spectrophotometric, colloidal gold, evidence collection and RFID modules are available.\n• Spectrophotometric module: multi-channel parallel configuration, with channels independently testing different items at the same time.\nConfigurable and widely applicable\n• Test fields: rapid testing of pesticide residues, veterinary drug residues, illegal additives and misused additives in agricultural products, with items extensible to meet actual needs.'
const agrApplications = 'On-site agricultural product safety screening — rapid field testing of pesticide and veterinary drug residues.\nRoutine supervision — daily agricultural input supervision by testing institutions.\nAgricultural product assurance — testing of toxic and harmful substances in agricultural products.\nValue chain quality control — safety testing in agricultural production, processing and distribution.'
const agrCapability = 'Pesticide residues: organophosphates and carbamates, profenofos, procymidone, chlorpyrifos, carbofuran, phorate and others.\nVeterinary drug residues: clenbuterol hydrochloride, salbutamol, ractopamine, sulfonamides, nitrofurans and others.\nAntibiotics: chloramphenicol, tetracycline, penicillin, gentamicin, erythromycin, quinolones and others.\nProhibited additives in agricultural products: formaldehyde sodium sulfoxylate, formaldehyde, borax, sodium thiocyanate, potassium bromate, pesticide residues, nitrite and others.'
const tofAdvantages = 'Ultra-low detection limit\n• Because of the low proton affinity, water ions do not react with any major component of clean air, making the instrument extremely sensitive to trace gases in a sample. It offers clear advantages over conventional GC-MS and provides real-time quantification without standards.\nReal-time trace analysis\n• Real-time monitoring of a broad range of volatile organic compounds in air, including alkanes, alcohols, phenols, ethers, aldehydes, ketones, acids and esters, with concentrations calculated for all components to give high-resolution measurement in time and space.\nDirect gas sample analysis\n• No sample preparation such as pre-concentration or chemical separation is required, so a full air sample can be introduced directly into the drift tube for dynamic measurement.\n• Multi-stage vacuum combined with efficient ion transmission removes the need for pre-separation and completes ionisation and detection of all VOC components quickly, greatly shortening analysis time.\nIntegrated vehicle-mounted design\n• A fully integrated design with no external backing vacuum pump. An internal touch computer supports vehicle use, and the adjustable touch screen allows control in confined spaces. Shock-resistant construction suits mobile surveys, and low power consumption allows battery operation.'
const tofApplications = 'Mobile surveys — patrol surveys in key industrial parks.\nEnvironmental research — real-time monitoring of ultra-low trace atmospheric VOCs.\nDrug enforcement — breath mass spectrometry research for identifying drug users.\nSecurity and safety — explosives analysis and analysis of prohibited or dangerous drugs.'
const titratorAdvantages = 'Zero-contact reagent change\n• The latest dosing unit technology makes reagent replacement easier and avoids contact with toxic or harmful reagents.\nIntelligent stirring\n• Bidirectional stirring control adjusts the stirring force to the set speed according to sample viscosity, with multi-stage intelligent speed regulation.\nDigital electrode\n• Signals and data can be transmitted over long distances without interference from ambient electromagnetic radiation; the signal is more stable, sensitive and accurate, and the electrode lasts longer.\nData management\n• PC software stores all measurement data and generates customised reports; the PC interface can connect a printer for complete data reports.\nData storage management\n• The instrument can store data and results directly on the network or in a LIMS. Results can be imported into data processing software for data management and traceability, with tiered access control.\nAutomated sample handling\n• Automated batch sample sequence analysis reduces manual work and improves efficiency. Multiple peripheral expansion serial ports allow additional dispensers and titration units to be connected.\nTitration tube design\n• The see-through body allows direct observation of the titration tube and the position of the flow switching valve. The four-path design adds an air port so that priming, cleaning, filling, titration and transfer can be fully automated with one button, and bubbles can be expelled in advance during operation.'
const titratorApplications = 'Food and hygiene: acid-base titration for total acid, amino acid nitrogen, saponification value and alkalinity; redox titration for iodine value, peroxide value and vitamin C; precipitation titration for salt and chloride; complexometric titration for calcium in milk and total hardness.\nDrug supervision and pharmaceuticals: water content determination; non-aqueous acid-base titration with perchloric acid for antibacterials and amines; redox titration with nitrous acid for sulfonamides; precipitation titration with silver nitrate for barbiturates; complexometric titration with mercuric nitrate for penicillins.\nPetroleum and chemicals: non-aqueous acid-base titration for TAN and TBN; bromine value, carbonyl index, mercaptan sulfur and iodine value; water content; pH and fluoride content.\nEnvironment and water treatment: boiler water pH, phenolphthalein alkalinity, conductivity, total alkalinity and continuous chloride determination; feed and raw water pH, total alkalinity, conductivity and continuous chloride and hardness determination; dissolved solids, relative alkalinity and chloride ratio.'
const kfAdvantages = 'Touch-screen workstation\n• Three access levels (administrator, expert, standard user) with digital signature, data traceability and audit trail functions.\nZero-contact reagent change\n• The latest dosing unit technology makes reagent replacement easier and avoids contact with toxic or harmful reagents.\nIntelligent stirring\n• Bidirectional stirring control adjusts the stirring force to the set speed according to sample viscosity, with multi-stage intelligent speed regulation.\nAutomatic sample recognition\n• Water determination starts without manual initiation: once the sample is added the instrument senses it automatically and begins testing.\nSolvent management system\n• A built-in pump-based solvent management system fully seals the reaction vessel. Karl Fischer reagent addition and waste removal are performed with a single button press, and the waste bottle has an anti-siphon device.\nData storage management\n• The instrument can store data and results directly on the network or in a LIMS. Results can be imported into data processing software for data management and traceability, with tiered access control.\nAutomated sample handling\n• An automatic multi-position Karl Fischer oven can be connected for sequence batch analysis, reducing manual work and improving efficiency for insoluble solid samples or samples that react with the reagent.\nTitration tube design\n• The see-through body allows direct observation of the titration tube and the position of the flow switching valve.'
const kfApplications = 'Food and hygiene: cereals, milk powder, oils, dehydrated vegetables, meat products, baked goods, honey, concentrated juice and health foods such as protein powder; sweeteners such as maltitol and preservatives such as potassium sorbate. Standards: GB 5009.3-2016 (National food safety standard — determination of moisture in foods) and ISO 16634-1:2008 (Food products — determination of the total nitrogen content by combustion and calculation of crude protein content — Part 1: determination of moisture by the Karl Fischer method).\nDrug supervision and pharmaceuticals: active pharmaceutical ingredients such as antibiotics and vitamins, and traditional Chinese medicine extracts; lactose, mannitol and microcrystalline cellulose as common fillers where moisture affects tablet formation; tablets, capsules, powders and lyophilised injections. Standard: Chinese Pharmacopoeia (ChP 2020) Part IV general chapter 0832, determination of water.\nPetroleum and chemicals: petrol, diesel, lubricating oil, transformer oil and aviation kerosene, where excessive moisture can cause engine faults or insulation failure; base oils, solvents such as ethanol and ethylene glycol, plastic pellets such as polyethylene and polypropylene, and rubber raw materials. Standards: GB/T 11133-2015 (determination of water content in petroleum products, lubricating oils and additives — Karl Fischer method) and GB/T 6283-2008 (determination of water content in chemical products — Karl Fischer method, general method).\nEnvironment and water treatment: solid samples such as soil, sediment and sludge, where moisture affects the accuracy of subsequent extraction and digestion, and hazardous waste such as waste plastics and oil sludge. Standards: HJ 677-2013 (solid waste — determination of hexavalent chromium — ammonium ferrous sulfate titration, with Karl Fischer moisture determination in the appendix) and GB/T 23869-2009 (determination of moisture in dyes and dye intermediates).'

/**
 * 产品详情英文正文（B2 批次）。参数与说明逐条对应中文原文，
 * 重复出现的通用段落（一体化设计、现场取证等）采用统一英文表述，保证跨产品一致。
 */
export const productEn: Record<string, ProductEn> = {
  'efd-f-pro': {
    description: 'The trace evidence collection workstation integrates spectrophotometry, colloidal gold, gas and radiation detection with on-site forensic modules in a single instrument. It supports mobile investigation, on-site evidence preservation, controlled reagent management and ID/fingerprint evidence capture, and is designed for food-drug-environment crime scene investigation and similar multi-scenario work. It covers illegal additives, adulterated health products, poisons, toxic and harmful gases and more, delivering a closed loop of on-site sampling, immediate analysis, full-process record keeping and evidence solidification.',
    parameters: [
      { label: "Integrated modules", value: "Spectrophotometry, colloidal gold, gas/radiation and on-site forensic modules" },
      { label: "Test scope", value: "Illegal additives, adulterated health products, poisons, toxic and harmful gases" },
      { label: "Form factor", value: "Hand-carried integrated design functioning as a mobile rapid-testing laboratory" },
      { label: "Evidence & traceability", value: "Identity verification, fingerprint capture and electronic signature for full traceability" },
    ],
    sections: [
      { heading: 'Technology and core principle', text: 'The workstation integrates spectrophotometry, colloidal gold, gas and radiation detection with on-site forensics in one instrument. It provides mobile investigation, on-site evidence preservation, controlled reagent management and ID/fingerprint evidence capture, and suits food-drug-environment crime scene investigation and similar multi-scenario needs. Test capability covers illegal additives, adulterated health products, poisons and toxic gases, delivering a closed loop of on-site sampling, immediate analysis, traceable records and solid evidence.' },
      { heading: 'All-in-one integration', text: 'Multiple detection and forensic modules are integrated so that one device covers complex on-site investigation needs, removing the need to coordinate several instruments and greatly reducing the cost of carrying and deploying equipment.' },
      { heading: 'Portable, immediate on-site testing', text: 'The hand-carried, integrated design deploys quickly at enforcement sites and works as a mobile mini-laboratory. Samples no longer need to be sent away: analysis starts immediately after sampling and the testing cycle is greatly shortened.' },
      { heading: 'Broad coverage, comprehensive indicators', text: 'Testing covers food, drugs, water, gas, soil and radiation, across comprehensive multi-domain indicators, meeting the needs of food-drug-environment case investigation, poisoning emergency response and environmental safety screening.' },
      { heading: 'Parallel channels for efficient screening', text: 'Multiple independent detection channels, each with independent temperature control and light-source switching, supports simultaneous testing of multiple batches and items, significantly improving bulk screening throughput.' },
      { heading: 'Wide temperature range, stable and reliable', text: 'The built-in thermostatic heating system holds temperature precisely across a wide operating temperature range, suiting plateau and low-temperature environments. The instrument runs without vibration and with low noise, giving stable, repeatable results.' },
      { heading: 'Full traceability and compliant evidence', text: 'Identity verification, fingerprint capture and electronic signature functions link test data automatically to the officer and sample information, so every operation is traceable and the evidence can be solidified in line with enforcement requirements.' },
      { heading: 'Typical applications', text: 'Public security enforcement: food-drug-environment crime scene investigation, rapid screening of toxic or harmful food and drugs, on-site preservation of case evidence.\nEmergency response: poisoning incident testing, food safety incident screening, environmental pollution monitoring.\nSupervision screening: campaigns against illegal additives in health products, food sampling in farmers’ markets, environmental and radiation safety screening at key sites.\nFront-line enforcement: rapid testing at police stations and market supervision offices, mobile testing in remote areas.\nEvent security: food safety assurance for major events, radiation and gas safety screening in key areas.' },
    ],
  },
  'efd-f': {
    parameters: [
      { label: "Detection method", value: "Laser Raman spectroscopy with nanoscale surface enhancement" },
      { label: "Test scope", value: "High-risk pesticide residues, veterinary drug residues, non-food chemicals, misused food additives, toxic and harmful substances, and illegal additives in health products" },
      { label: "Form factor", value: "Highly integrated all-in-one design" },
      { label: "Evidence capture", value: "Fingerprint, identity and electronic signature functions" },
    ],
    description: 'The EFD-F portable Raman spectrometer uses advanced laser Raman spectroscopy combined with nanoscale surface enhancement to screen food and drugs on site for high-risk pesticide residues, veterinary drug residues, non-food chemicals, misused food additives, toxic and harmful substances and illegal additives in health products. Designed for front-line supervision units, it is simple, accurate, efficient and portable, and can be taken to the site immediately so that rapid testing plays its role in first-line screening.',
    sections: [
      { heading: 'Technology overview', text: 'The EFD-F portable Raman spectrometer uses advanced laser Raman spectroscopy with nanoscale surface enhancement to screen food and drugs on site for high-risk pesticide residues, veterinary drug residues, non-food chemicals, misused additives, toxic substances and illegal additives in health products. Designed for front-line supervision units, it is simple, accurate, efficient and portable, and can be taken to the site immediately so that rapid testing performs its first-line screening role.' },
      { heading: 'Core advantages', text: 'Advanced detection technology\n• State-of-the-art identification technology combining Raman and forensics modules, with molecular spectral identification that is accurate and efficient.\n• Advanced algorithms produce results for several test items from one sample preparation step.\nIntelligent functions\n• Face recognition\n• Fingerprint reading\n• ID card information\n• RFID electronic tags\n• Intelligent alerts\nImmediate on-site testing\n• Fully integrated design\n• Hand-carried to the site\n• A small mobile laboratory\n• On-site sampling, immediate analysis\n• Automatic result identification\nConfigurable and widely applicable\n• Test fields: broad routine indicators across food, drugs, water, gas and soil.\n• On-site evidence: fingerprint, identity and electronic signature functions provide full traceability and solid evidence.' },
      { heading: 'Applications', text: 'Case work — first-line screening of leads at food-drug-environment case sites.\nEvent assurance — safety assurance at large events.\nRoutine supervision — daily food, drug and environmental quality supervision by testing institutions.\nFood chain quality control — rapid testing in agricultural production, food processing and distribution.' },
      { heading: 'Test capability', text: 'Pesticide residues in fruit and vegetables: chlorpyrifos, dicofol, phosmet, isocarbophos, carbendazim, thiram, difenoconazole, acetamiprid, fenvalerate and others.\nIllegal additives in health products: phenolphthalein, PDE-5 inhibitors, sibutramine, nifedipine, metformin hydrochloride and others.\nToxic and harmful substances: paraquat, diquat, ANTU, aconitine, fenthion, fenamiphos, isofenphos-methyl and others.\nIllegal food additives: melamine, urotropine, sodium thiocyanate, basic yellow O, Sudan red and others.' },
    ],
  },
  'efd-f1560': {
    description: 'With a distinctive portable design and innovative use of spectrophotometry and colloidal gold detection, the FD-F1560 addresses food safety hotspots, difficult problems and key control points in the food chain. It is comprehensive, accurate, fast, easy to operate and robust, meeting both laboratory and on-site testing needs and delivering a closed loop of on-site sampling, immediate analysis, data upload and evidence solidification.',
    parameters: [
      { label: "Detection platforms", value: "Combined spectrophotometric and colloidal gold immunochromatographic modules" },
      { label: "Form factor", value: "Shock-resistant hand-carried integrated case supporting off-grid field testing" },
      { label: "Operation", value: "Full-lamination capacitive touch screen with self-check and guided workflow" },
      { label: "Security & traceability", value: "State-grade encryption, GPS/BeiDou positioning and multi-mode wireless upload" },
    ],
    sections: [
      { heading: 'Technology and core principle', text: 'The FD-F1560 uses a distinctive portable design with spectrophotometric and colloidal gold detection to address food safety hotspots, difficult problems and key control points in the food chain. Comprehensive, accurate, easy to operate and robust, it serves laboratory and on-site testing alike and delivers a closed loop of on-site sampling, immediate analysis, data upload and evidence solidification.' },
      { heading: 'All-in-one case design, ready anywhere', text: 'The integrated, hand-carried and shock-resistant design needs no installation or commissioning and can be deployed quickly in farmers’ markets, production workshops, restaurant kitchens, emergency sites and remote stations. The large built-in battery supports extended off-grid field operation without external power, making it a true mobile laboratory.' },
      { heading: 'Dual technology platforms, broad indicator coverage', text: 'Spectrophotometric and colloidal gold immunochromatographic modules cover broad routine indicators including pesticide residues, misused food additives, non-food chemicals, veterinary drug residues, biotoxins, antibiotics and aquatic product freshness. It specifically supports priority supervision items such as malachite green, chloramphenicol, nitrofurans and sulfonamides, replacing several single-function instruments and lowering purchase and maintenance costs.' },
      { heading: 'Intelligent touch operation', text: 'The large HD full-lamination capacitive touch screen is dust and dirt resistant for demanding sites. Built-in intelligent test programmes, start-up self-check and automatic wavelength calibration simplify the workflow to sampling, loading, item selection and automatic results, so front-line staff need no specialist background.' },
      { heading: 'Multi-channel parallel testing', text: 'Multiple independent channels, each with independent temperature control and light-source switching, run multiple batches and different items simultaneously—raising throughput for high-volume sites such as farmers’ markets and supermarkets, meeting high-throughput screening demands.' },
      { heading: 'State-grade data security and traceability', text: 'An open-source operating system with state-grade encryption keeps test data secure. Built-in GPS/BeiDou positioning binds each record to sampling location, operator and time, while Bluetooth, WiFi, wired LAN and cellular networks support real-time upload to supervision platforms.' },
      { heading: 'Typical applications', text: 'Supervision and enforcement: market supervision sampling, police food-drug-environment scene investigation, agricultural product testing by agriculture and rural affairs departments.\nDistribution: entry testing at farmers’ markets, self-inspection by supermarkets, sampling in cold-chain logistics.\nProduction: incoming material inspection, in-process quality control and finished-product self-inspection in food manufacturing.\nPublic settings: ingredient acceptance in school and workplace canteens, food safety assurance at major events, emergency screening in food safety incidents.\nFront-line stations: township supervision offices, community rapid-testing stations and primary healthcare centres.' },
    ],
  },
  'efd-f1050': {
    parameters: [
      { label: "Detection method", value: "Digital image recognition with rapid immunofluorescence chromatography" },
      { label: "Test scope", value: "Clenbuterol-type substances, veterinary drug residues, antibiotics, mycotoxins, animal diseases and illegal food or drug additives" },
      { label: "Detector", value: "High-precision CCD" },
      { label: "Printing", value: "On-site result printing" },
    ],
    description: 'The EFD-F1050 food and drug colloidal gold analyser uses digital image recognition combined with immunochromatographic rapid testing to detect clenbuterol, veterinary drug residues, antibiotics, mycotoxins, animal diseases and illegal additives in food and drugs on site. It is used for food-drug-environment crime scene investigation and food safety rapid testing.',
    sections: [
      { heading: 'Technology overview', text: 'The EFD-F1050 food and drug colloidal gold analyser uses advanced digital image recognition with immunochromatographic rapid testing to detect clenbuterol, veterinary drug residues, antibiotics, mycotoxins, animal diseases and illegal food and drug additives on site. Typical uses are food-drug-environment crime scene investigation and food safety rapid testing.' },
      { heading: 'Core advantages', text: 'Simple and easy to use\n• Training videos and written guidance; a procedural workflow that is easy to follow.\n• Friendly human-machine interaction with convenient testing and secure data.\nHighly intelligent\n• A high-precision CCD gives high sensitivity, automatic result determination within seconds and on-site printing.\n• A professional data management system provides powerful data handling and application.\nImmediate on-site testing\n• Fully integrated design\n• Hand-carried to the site\n• A small mobile laboratory\n• On-site sampling, immediate analysis\n• Automatic result identification\nConfigurable and widely applicable\n• Test fields: a wide range of routine indicators across food, drugs and water.\n• On-site evidence: fingerprint, identity and electronic signature functions provide full traceability and solid evidence.' },
      { heading: 'Applications', text: 'Case work — first-line screening of leads at food-drug-environment case sites.\nEvent assurance — food-drug-environment safety assurance at large events.\nRoutine supervision — daily food, drug and environmental quality supervision by testing institutions.\nFood chain quality control — rapid testing in agricultural production, food processing and distribution.' },
      { heading: 'Test capability', text: 'Illegal chemical additives in food: formaldehyde sodium sulfoxylate, formaldehyde, borax, sodium thiocyanate, potassium bromate, pesticide residues, methanol and others.\nIllegal additives in health products: benzodiazepines, piroxicam, dihydropyridines, PDE-5 inhibitors, alkaloids and others.\nMisused food additives: nitrite, sulfur dioxide, aluminium potassium sulfate, potassium sorbate, sodium benzoate, peroxide value and others.\nProhibited veterinary drug residues: clenbuterol hydrochloride, ractopamine, salbutamol, malachite green, chloramphenicol, sulfonamides and others.' },
    ],
  },
  'efd-f600': {
    parameters: [
      { label: "Detection method", value: "Spectrophotometric colorimetry and colloidal gold immunochromatography" },
      { label: "Form factor", value: "Integrated handheld design for one-handed use" },
      { label: "Power", value: "Built-in high-capacity lithium battery" },
      { label: "Evidence capture", value: "Audio recording, video recording, photography and electronic signatures" },
    ],
    description: 'The EFD-F600 handheld intelligent tester uses a handheld design with highly integrated spectrophotometric and colloidal gold modules for rapid testing of pesticide residues, veterinary drug residues, antibiotics, illegal additives and misused food additives. Small and light, it can be held in one hand for easy carrying and operation, and is used for food-drug-environment crime scene investigation and similar scenarios.',
    sections: [
      { heading: 'Technology overview', text: 'The EFD-F600 handheld intelligent tester uses a handheld design with highly integrated spectrophotometric and colloidal gold modules for rapid testing of pesticide residues, veterinary drug residues, antibiotics, illegal additives and misused food additives. Small and light, it can be held in one hand for easy carrying and operation, and is used for food-drug-environment crime scene investigation and similar scenarios.' },
      { heading: 'Core advantages', text: 'Light and portable\n• A handheld all-in-one design that can be held in one hand for easy carrying and operation; the built-in large battery supports on-site and mobile testing.\nMulti-function integration\n• Spectrophotometric colorimetric and colloidal gold immunochromatographic modules, plus audio recording, photography and video for varied daily testing needs.\nImmediate on-site testing\n• Fully integrated design\n• Hand-carried to the site\n• A small mobile laboratory\n• On-site sampling, immediate analysis\n• Automatic result identification\nConfigurable and widely applicable\n• Test fields: a wide range of routine indicators across food, drugs and water.\n• On-site evidence: audio, video, photography and electronic signature functions provide full traceability and solid evidence.' },
      { heading: 'Applications', text: 'Case work — first-line screening of leads at food-drug-environment case sites.\nEvent assurance — food-drug-environment safety assurance at large events.\nRoutine supervision — daily food, drug and environmental quality supervision by testing institutions.\nFood chain quality control — rapid testing in agricultural production, food processing and distribution.' },
      { heading: 'Test capability', text: 'Illegal chemical additives in food: formaldehyde sodium sulfoxylate, formaldehyde, borax, sodium thiocyanate, potassium bromate, pesticide residues, methanol and others.\nIllegal additives in health products: benzodiazepines, piroxicam, dihydropyridines, PDE-5 inhibitors, alkaloids and others.\nMisused food additives: nitrite, sulfur dioxide, aluminium potassium sulfate, potassium sorbate, sodium benzoate, peroxide value and others.\nEcological pollutants: cyanide, free chlorine, ammonia nitrogen, hexavalent chromium, turbidity, formaldehyde, sulfate, iron, zinc, aluminium and others.' },
    ],
  },
  'efd-f1180': {
    parameters: [
      { label: "Detection method", value: "Spectrophotometry" },
      { label: "Channel architecture", value: "Built-in multi-channel multi-wavelength optical module with independent channel control" },
      { label: "Form factor", value: "Highly integrated portable design for immediate on-site water analysis" },
      { label: "Optional forensics", value: "Optional fingerprint, identity and electronic signature functions" },
    ],
    description: 'The EFD-F1180 multi-parameter water quality analyser uses spectrophotometric detection for rapid testing of common physicochemical and toxicological indicators and heavy metals in water. With an intelligent operating system and data platform it supports rapid screening alongside laboratory water analysis, complementing bench instruments and saving time and cost.',
    sections: [
      { heading: 'Technology overview', text: 'The EFD-F1180 multi-parameter water quality analyser uses spectrophotometric detection for rapid testing of common physicochemical and toxicological indicators and heavy metals in water. With an intelligent operating system and data processing platform it supports rapid screening alongside laboratory water analysis, complementing bench instruments and saving time and cost.' },
      { heading: 'Core advantages', text: 'Simple and easy to use\n• Training videos and written guidance; a procedural workflow that is easy to follow.\n• Friendly human-machine interaction with convenient testing and secure data.\nHigh throughput and efficiency\n• A multi-source detection module with built-in multi-channel multi-wavelength optical modules for simultaneous testing.\n• Each channel is independently controlled, supporting independent testing of multiple batches and items.\nImmediate on-site testing\n• Fully integrated design\n• Hand-carried to the site\n• A small mobile laboratory\n• On-site sampling, immediate analysis\n• Automatic result identification\nConfigurable and widely applicable\n• Test fields: broad routine water quality indicators.\n• On-site evidence: optional fingerprint, identity and electronic signature functions provide full traceability and solid evidence.' },
      { heading: 'Applications', text: 'Case work — first-line screening of leads at food-drug-environment case sites.\nEvent assurance — food-drug-environment safety assurance at large events.\nRoutine supervision — daily food, drug and environmental quality supervision by testing institutions.\nWater quality testing — rapid testing of polluted and domestic water.' },
      { heading: 'Test capability', text: 'Indicator group 1: permanganate index, ammonia nitrogen, sulfide, cyanide, fluoride and others.\nIndicator group 2: total hardness, sulfate, hexavalent chromium, iron, zinc, aluminium, total chromium and others.\nIndicator group 3: formaldehyde in water, nitrite nitrogen, nitrate nitrogen, chloride and others.\nIndicator group 4: chemical oxygen demand (COD), total chlorine, residual chlorine, turbidity, total phosphorus, total nitrogen and others.' },
    ],
  },
  'efd-fsb02': {
    description: 'The EFD-FSB02 heavy metal analyser uses laser-induced breakdown spectroscopy (LIBS): a high-energy pulsed laser excites the sample into a plasma and the atomic emission spectrum is analysed for simultaneous qualitative and quantitative multi-element testing. No sample preparation and no chemical reagents are needed—one button gives on-site results, making it an efficient portable solution for soil heavy metal screening and pollution investigation.',
    parameters: [
      { label: "Detection principle", value: "Laser-induced breakdown spectroscopy (LIBS) without sample preparation or chemical reagents" },
      { label: "Analytical capability", value: "Simultaneous qualitative and quantitative multi-element analysis with custom matrix calibration" },
      { label: "Form factor", value: "Lightweight handheld design using an eye-safe laser wavelength" },
      { label: "Interface", value: "HD colour touch screen with one-button operation and misoperation protection" },
    ],
    sections: [
      { heading: 'Technology and core principle', text: 'The EFD-FSB02 uses laser-induced breakdown spectroscopy (LIBS). A high-energy pulsed laser excites the sample into a plasma and the atomic emission spectrum is analysed for simultaneous qualitative and quantitative multi-element testing. No sample preparation and no chemical reagents are required—one button gives on-site results, making it an efficient portable solution for soil heavy metal screening and pollution investigation.' },
      { heading: 'LIBS laser technology, rapid non-destructive screening', text: 'LIBS analysis requires no sample preparation and no chemical reagents: point the instrument at the sample surface. Dual rapid-screening and fine-analysis modes return immediate results on site, with non-destructive testing and much higher efficiency for large-area on-site screening.' },
      { heading: 'Multi-element simultaneous analysis, rich databases', text: 'Al, Cr, Ni, Cu, Sn, Pb, Zn, Mn, Mo, Co and multiple heavy metals and elements can be analysed qualitatively and quantitatively at the same time. Built-in databases cover multiple alloy matrices and extensive grade libraries, and calibration curves can be customised for local soil matrices for more accurate results.' },
      { heading: 'Handheld light-weight design', text: 'The lightweight ergonomic main unit can be held comfortably in one hand. No laboratory equipment and no external power are needed, so it can be used in fields, mountainous mining areas and contaminated sites—open the case and start testing wherever you are.' },
      { heading: 'Eye-safe wavelength, durable and reliable', text: 'An eye-safe laser wavelength means no additional protective equipment is required. The pulsed laser has a life of an extended operational service life, giving a stable, durable light source for intensive field use.' },
      { heading: 'One-button operation, no specialist background needed', text: 'A high-definition colour touch screen with a simplified workflow supports one-button testing and removes complex parameter settings to prevent misoperation. Front-line staff need no spectroscopy background and can operate the instrument after short training.' },
      { heading: 'Typical applications', text: 'Ecology and environment: on-site investigation of soil heavy metal pollution, contaminated site surveys, environmental enforcement testing.\nAgriculture and rural affairs: soil heavy metal surveys of arable land, safety surveys of agricultural production areas, farmland environmental monitoring.\nNatural resources: geological and mineral exploration, soil environmental quality surveys, monitoring around mines.\nIndustrial enterprises: self-inspection of industrial and mining land, plant soil pollution screening, rapid heavy metal testing of solid waste.\nEmergency monitoring: on-site testing of sudden environmental pollution incidents and rapid investigation of heavy metal contamination.' },
    ],
  },
  'efd-fs3000': {
    parameters: [
      { label: "Detection method", value: "Nucleic acid testing on a microfluidic platform" },
      { label: "Sample loading", value: "Pre-embedded reagents; no manual reagent addition required" },
      { label: "Parallel reaction", value: "Single sample loading evenly distributed across multiple independent reaction zones" },
      { label: "Chip options", value: "Customizable multiplex test chips with selectable target combinations" },
    ],
    description: 'The EFD-FS3000 rapid meat identification system uses a microfluidic nucleic acid testing platform for meat adulteration, animal-derived ingredients and African swine fever testing, and can be upgraded for pathogens and genetically modified organisms. It is a fully automated POCT molecular test with pre-embedded reagents: no reagent addition is needed and the analysis is automatic.',
    sections: [
      { heading: 'Technology overview', text: 'The EFD-FS3000 rapid meat identification system uses a microfluidic nucleic acid testing platform for meat adulteration, animal-derived ingredients and African swine fever testing, and can be upgraded for pathogens and GMO testing. It is a fully automated POCT molecular test with pre-embedded reagents: no reagent addition is needed and the whole analysis runs automatically.' },
      { heading: 'Core advantages', text: 'Distinctive microfluidic technology\n• Reagents are pre-embedded in the microfluidic chip. After a single sample loading step the instrument distributes the sample evenly to multiple independent reaction zones for simultaneous testing of several indicators; consumables of different specifications are available.\nAutomated POCT testing\n• One loading step tests several items, with pre-embedded reagents and no reagent handling. Microfluidic technology performs the whole analysis automatically, so no specialist operator is needed.\nMinimal operation, extremely fast results\n• Pre-embedded reagents, no reagent addition\n• Fully automatic analysis for easy results\n• One loading step, multiple channels in parallel\n• Intelligent system with automatic result identification\nConfigurable items, wide application\n• Test items: chicken, duck, pork, mutton, beef and horse derived ingredients; pathogens and diseases can be added.\n• Chip customisation: multiplex test chips can be customised, with selectable item combinations.' },
      { heading: 'Applications', text: 'Case work — first-line screening of leads at food-drug-environment case sites.\nEvent assurance — food-drug-environment safety assurance at large events.\nRoutine supervision — daily food, drug and environmental quality supervision by testing institutions.\nSpecies identification — identification of rare and endangered wild animals and plants.' },
      { heading: 'Test capability', text: 'Animal-derived ingredient identification: chicken, duck, pork, beef, mutton and others.\nFoodborne pathogens: salmonella, Staphylococcus aureus, Listeria monocytogenes, Shigella, E. coli and others.\nSwine disease testing: African swine fever virus, classical swine fever virus, highly pathogenic porcine reproductive and respiratory syndrome, porcine circovirus and others.\nGMO testing: genetically modified maize, soybean and others.' },
    ],
  },
  'efd-icheck': {
    description: 'The FD-iCheck mycotoxin analyser is built on colloidal gold immunochromatography (GICA) with a high-precision image analysis algorithm. It supports multi-strip simultaneous testing and intelligent calibration without standards, delivering fast, accurate and safe quantitative mycotoxin testing across grain, edible oil, soy sauce, rice wine and vinegar matrices.',
    parameters: [
      { label: "Detection principle", value: "Colloidal gold immunochromatography (GICA) with quantitative image analysis" },
      { label: "Calibration", value: "Standard-free intelligent calibration via QR code and RFID" },
      { label: "Screening mode", value: "Multi-strip simultaneous testing for high-throughput batch screening" },
      { label: "Data output", value: "Built-in thermal printer with USB export and WiFi/Ethernet connectivity" },
    ],
    sections: [
      { heading: 'Technology and core principle', text: 'The FD-iCheck mycotoxin analyser combines colloidal gold immunochromatography (GICA) with a high-precision image analysis algorithm. It supports multi-strip simultaneous testing and intelligent standard-free calibration for fast, accurate and safe quantitative mycotoxin testing across grain, edible oil, soy sauce, rice wine, vinegar and other matrices.' },
      { heading: 'Intelligent calibration, avoiding toxic standards', text: 'QR-code and RFID calibration modes remove the need to calibrate with toxic mycotoxin standards, making operation safer and calibration more convenient and eliminating contact risk from the source—well suited to front-line and on-site testing.' },
      { heading: 'High-precision image quantification, rapid automatic reading', text: 'A high-sensitivity optical imaging module delivers reliable quantification. Results are output automatically right after testing completes, without manual reading, avoiding human error and keeping results objective and traceable.' },
      { heading: 'Multi-strip parallel testing, high-throughput screening', text: 'The multi-strip design screens multiple mycotoxins on a single card, supporting single and multi-group parallel modes raising throughput for high-volume seasons such as grain purchasing.' },
      { heading: 'Compact and easy to operate', text: 'Compact and easy to move, it can be used in the laboratory or on site. A touch LCD screen provides an intuitive interface and the system supports Chinese and English, so operators need no specialist background.' },
      { heading: 'Flexible data output', text: 'A built-in thermal printer prints results immediately. USB export and WiFi/Ethernet communication upload data to a management system and are compatible with mainstream office systems for archiving, statistics and traceability.' },
      { heading: 'Typical applications', text: 'Grain storage: rapid mycotoxin screening on intake at granaries and purchasing stations.\nGrain and oil processing: incoming material acceptance, in-process control and finished-product self-inspection for oil, flour and feed producers.\nMarket supervision: sampling in distribution by market supervision and grain authorities, mobile testing at front-line stations.\nThird-party testing: bulk sample screening by testing institutions to improve efficiency and reduce cost.\nCondiment testing: quantitative mycotoxin testing of soy sauce, rice wine, vinegar and other fermented products.' },
    ],
  },
  'food-environment-platform': {
    parameters: [
      { label: "Core functions", value: "Lead and task management, investigation guidance, examination workflow guidance, real-time test data collection, and report and document preparation" },
      { label: "Workflow", value: "Lead registration > classified investigation tasks > test data collection > process documents > case data" },
      { label: "Knowledge base", value: "Laws and regulations, experimental tutorials and training materials" },
      { label: "Custom development", value: "Custom development based on food-drug-environment case workflows and investigation requirements" },
    ],
    description: 'The food-drug-environment investigation platform is a working system that spans the whole investigation, testing and evidence-collection process. Combining a working platform with data management, it provides lead and task management, investigation guidance, real-time test data collection, report and document generation, audio-visual material capture, equipment management and dispatch, controlled reagent and sample management, laboratory safety management, and case-file visualisation of operational data.',
    sections: [
      { heading: 'Technology overview', text: 'The food-drug-environment investigation platform spans the whole investigation, testing and evidence-collection process. Combining a working platform and data management, it supports lead and task management, investigation and procedure guidance, real-time test data collection, report and document generation, audio-visual capture, equipment management and dispatch, controlled reagent and sample management, laboratory safety management, and case-file visualisation of operational data—improving efficiency and addressing practical difficulties in daily work.' },
      { heading: 'Platform advantages', text: 'Data visualisation — statistics, analysis and visual presentation of operational data and task flows across the laboratory and investigation work.\nFull-process intelligent management — the business data management system covers lead registration, investigation task creation by category, test data collection, process document generation and case-file conversion in one intelligent flow.\nEnd-to-end intelligent guidance — full-process guidance for investigation and testing; results are automatically compared against legal standards and presented clearly; workflows are integrated with the investigation process and data converts directly into case files; rapid-testing devices and data are managed centrally.\nCustomised development — developed around public security investigation procedures and evidence-collection practice, delivering multi-scenario collection and multi-chain data management to match user requirements.\nKnowledge base — integrated laws and regulations, laboratory tutorials and training material for reference at any time.' },
    ],
  },
  'device-data-platform': {
    parameters: [
      { label: "Core functions", value: "Data visualisation, test management, statistical analysis, device management and system configuration" },
      { label: "Data input", value: "Reads data directly from registered rapid testing devices" },
      { label: "Device management", value: "Addition, issue, return and verification" },
      { label: "Custom development", value: "Custom development to customer requirements" },
    ],
    description: 'The instrument data management platform combines data visualisation, testing management, statistical analysis, device control and system configuration for quality supervision, environmental monitoring, food safety and similar fields. The dashboard shows core indicators such as rapid-test count, laboratory-test count and pass rate, with multi-dimensional analysis and visual presentation. Testing management controls rapid and laboratory test data end to end; statistical analysis supports decision making; device management tracks the full life cycle; and system configuration secures permissions and data.',
    sections: [
      { heading: 'Technology overview', text: 'The instrument data management platform combines data visualisation, testing management, statistical analysis, device control and system configuration for quality supervision, environmental monitoring and food safety. The dashboard dynamically presents rapid-test count, laboratory-test count, pass rate and other core indicators with multi-dimensional analysis and visualisation. Testing management controls rapid and laboratory data end to end; statistics provide deeper insight for decisions; device management covers the full life cycle; and system configuration secures permissions and data. Its core strengths are efficient visualisation, closed-loop management, intelligent statistics, flexible extensibility and compliance.\nPlatform advantages\nData visualisation — reads data directly from connected rapid-test instruments, displays big-data statistics in real time and supports data queries.\nStatistical analysis — results: real-time review and testing statistics. Data presentation: top ten units and testing volume over a period. Statistics: by test item category and by device name.\nDevice management — add, check out, return and verify devices, making allocation systematic and keeping repair and verification status up to date so that devices are available, traceable and auditable.\nCustomised development — tailored device management and testing data storage, statistics and analysis centres built around customer requirements.' },
    ],
  },
  'agr-fpro': {
    parameters: [
      { label: "Detection module", value: "Raman spectroscopy" },
      { label: "Evidence capture", value: "Fingerprint, identity and electronic signature functions" },
      { label: "Form factor", value: "Highly integrated all-in-one design" },
      { label: "Test scope", value: "Active and undeclared pesticide ingredients, and toxic or harmful substances in agricultural products" },
    ],
    description: 'The new-generation agricultural input enforcement kit integrates several analytical technologies to test on site whether pesticides contain the declared active ingredients, whether other hidden components have been added, and whether agricultural products contain toxic or harmful substances. It includes mobile investigation, on-site evidence preservation, reagent control and ID/fingerprint evidence capture, and is used for rapid on-site screening and confirmation.',
    sections: [
      { heading: 'Technology overview', text: 'The AGR-F-Pro agricultural input enforcement kit integrates several analytical technologies to test on site whether pesticides contain the declared active ingredients, whether other hidden components have been added, and whether agricultural products contain toxic or harmful substances. It provides mobile investigation, on-site evidence preservation, reagent control and ID/fingerprint evidence capture, and is used for rapid on-site screening, confirmation and analysis.' },
      { heading: 'Core advantages', text: 'Multi-function detection technology\n• Raman spectroscopy\n• New-generation spectrophotometric detection\n• Colloidal gold detection\n• Real-time gas monitoring\n• Real-time radiation monitoring\nIntelligent functions\n• Face recognition\n• Fingerprint reading\n• ID card information\n• RFID electronic tags\n• Intelligent alerts\nImmediate on-site testing\n• Fully integrated design\n• Hand-carried to the site\n• A small mobile laboratory\n• On-site sampling, immediate analysis\n• Automatic result identification\nConfigurable and widely applicable\n• Test fields: a wide range of routine indicators covering agricultural input counterfeiting, pesticide residues in agricultural products and toxic or harmful substances.\n• On-site evidence: fingerprint, identity and electronic signature functions provide full traceability and solid evidence.' },
      { heading: 'Applications', text: 'Agricultural input counterfeiting control — rapid on-site screening of pesticide composition.\nRoutine supervision — daily supervision of agricultural input assurance by testing institutions.\nAgricultural product assurance — testing of toxic and harmful substances in agricultural products.\nValue chain quality control — safety testing in agricultural production, processing and distribution.' },
      { heading: 'Test capability', text: 'Agricultural input enforcement indicators: paraquat, diquat, phorate, parathion-methyl, parathion, isocarbophos, thiram and others.\nPesticide residues in agricultural products: DDT, chlordimeform, aldrin, dieldrin, methamidophos, fenamiphos, chlorpyrifos and others.\nToxic and harmful substances in agricultural products: bromadiolone, norbormide, chlorophacinone, coumatetralyl, ANTU, aconitine, hypaconitine, mesaconitine and others.\nProhibited additives in agricultural products: formaldehyde sodium sulfoxylate, formaldehyde, borax, sodium thiocyanate, potassium bromate, pesticide residues, nitrite and others.' },
    ],
  },
  'agr-f1510': {
    parameters: [
      { label: "Detection method", value: "Enzyme inhibition, spectrophotometry and colloidal gold immunochromatography" },
      { label: "Detection channels", value: "Multi-channel parallel configuration; channels independently test different items simultaneously" },
      { label: "Form factor", value: "Portable integrated case; testing starts when opened" },
      { label: "Data management", value: "Task assignment, receipt and breakdown; sample management and testing; data storage and upload" },
    ],
    description: 'The AGR-F1510 rapid pesticide and veterinary drug residue analyser uses a distinctive portable design that combines three core modules: enzyme inhibition, spectrophotometry and colloidal gold immunochromatography. Integrated information management covers task dispatch, receipt and breakdown, sample management, testing, data storage and upload. It is widely used for rapid testing of pesticide residues, veterinary drug residues, illegal additives and misused additives in agricultural products, with test items extensible to suit actual needs.',
    sections: [
      { heading: 'Technology overview', text: 'The AGR-F1510 rapid pesticide and veterinary drug residue analyser uses a distinctive portable design that combines three core modules: enzyme inhibition, spectrophotometry and colloidal gold immunochromatography. Integrated information management covers task dispatch, receipt and breakdown, sample management, testing, data storage and upload. It is widely used for rapid testing of pesticide residues, veterinary drug residues, illegal additives and misused additives in agricultural products, with test items extensible to suit actual needs.' },
      { heading: 'Core advantages', text: agrAdvantages },
      { heading: 'Applications', text: agrApplications },
      { heading: 'Test capability', text: agrCapability },
    ],
  },
  'agr-f1560': {
    parameters: [
      { label: "Detection method", value: "Enzyme inhibition, spectrophotometry and colloidal gold immunochromatography" },
      { label: "Detection channels", value: "Multi-channel parallel configuration; channels independently test different items simultaneously" },
      { label: "Form factor", value: "Portable integrated case; testing starts when opened" },
      { label: "Data management", value: "Task assignment, receipt and breakdown; sample management and testing; data storage and upload" },
    ],
    description: 'The AGR-F1560 multi-function food safety analyser uses a distinctive portable design that combines three core modules: enzyme inhibition, spectrophotometry and colloidal gold immunochromatography. It addresses food safety hotspots, difficult problems and key control points in the food chain, with integrated information management covering task dispatch, receipt and breakdown, sample management, testing, data storage and upload. It is tailored for front-line supervision units.',
    sections: [
      { heading: 'Technology overview', text: 'The AGR-F1560 multi-function food safety analyser uses a distinctive portable design that combines three core modules: enzyme inhibition, spectrophotometry and colloidal gold immunochromatography. It addresses food safety hotspots, difficult problems and key control points in the food chain, with integrated information management covering task dispatch, receipt and breakdown, sample management, testing, data storage and upload. It is tailored for front-line supervision units.' },
      { heading: 'Core advantages', text: agrAdvantages },
      { heading: 'Applications', text: agrApplications },
      { heading: 'Test capability', text: agrCapability },
    ],
  },
  'agr-f1060': {
    parameters: [
      { label: "Detection method", value: "Enzyme inhibition, spectrophotometry and colloidal gold immunochromatography" },
      { label: "Form factor", value: "Portable integrated case" },
      { label: "Detector", value: "High-precision CCD" },
      { label: "Printing", value: "On-site result printing" },
    ],
    description: 'The AGR-F1060 agricultural product safety analyser uses a case-integrated portable design that combines three core modules: enzyme inhibition, spectrophotometry and colloidal gold immunochromatography. It is widely used for rapid testing of pesticide residues, veterinary drug residues, illegal additives and misused additives in agricultural products, with test items extensible to suit actual needs.',
    sections: [
      { heading: 'Technology overview', text: 'The AGR-F1060 agricultural product safety analyser uses a case-integrated portable design that combines three core modules: enzyme inhibition, spectrophotometry and colloidal gold immunochromatography. It is widely used for rapid testing of pesticide residues, veterinary drug residues, illegal additives and misused additives in agricultural products, with test items extensible to suit actual needs.' },
      { heading: 'Core advantages', text: 'Simple and easy to use\n• Training videos and written guidance; a procedural workflow that is easy to follow.\n• Friendly human-machine interaction with convenient testing and secure data.\nHighly intelligent\n• A high-precision CCD gives high sensitivity, automatic result determination within seconds and on-site printing.\n• A professional data management system provides powerful data handling and application.\nImmediate on-site testing\n• Fully integrated design\n• Hand-carried to the site\n• A small mobile laboratory\n• On-site sampling, immediate analysis\n• Automatic result identification\nConfigurable and widely applicable\n• Test fields: rapid testing of pesticide residues, veterinary drug residues, illegal additives and misused additives in agricultural products, with items extensible to meet actual needs.' },
      { heading: 'Applications', text: agrApplications },
      { heading: 'Test capability', text: agrCapability },
    ],
  },
  'agr-f600': {
    parameters: [
      { label: "Detection method", value: "Spectrophotometric colorimetry and colloidal gold immunochromatography" },
      { label: "Form factor", value: "Integrated handheld design for one-handed use" },
      { label: "Power", value: "Built-in high-capacity lithium battery" },
      { label: "Evidence capture", value: "Audio recording, video recording, photography and electronic signatures" },
    ],
    description: 'The AGR-F600 handheld intelligent tester uses a handheld design with highly integrated spectrophotometric and colloidal gold modules for rapid testing of pesticide residues, veterinary drug residues, antibiotics, illegal additives and misused food additives. Small and light, it can be held in one hand for easy carrying and operation, and is used in agricultural product safety screening and similar work.',
    sections: [
      { heading: 'Technology overview', text: 'The AGR-F600 handheld intelligent tester uses a handheld design with highly integrated spectrophotometric and colloidal gold modules for rapid testing of pesticide residues, veterinary drug residues, antibiotics, illegal additives and misused food additives. Small and light, it can be held in one hand for easy carrying and operation, and is used in agricultural product safety screening and similar work.' },
      { heading: 'Core advantages', text: 'Light and portable\n• A handheld all-in-one design that can be held in one hand for easy carrying and operation; the built-in large battery supports on-site and mobile testing.\nMulti-function integration\n• Spectrophotometric colorimetric and colloidal gold immunochromatographic modules, plus audio recording, photography and video for varied daily testing needs.\nImmediate on-site testing\n• Fully integrated design\n• Hand-carried to the site\n• A small mobile laboratory\n• On-site sampling, immediate analysis\n• Automatic result identification\nConfigurable and widely applicable\n• Test fields: a wide range of routine indicators across food, drugs and water.\n• On-site evidence: audio, video, photography and electronic signature functions provide full traceability and solid evidence.' },
      { heading: 'Applications', text: agrApplications },
      { heading: 'Test capability', text: agrCapability },
    ],
  },
  'agr-e10s': {
    parameters: [
      { label: "Integrated equipment", value: "Mobile enforcement terminal, tablet, body camera, portable printer, voice recorder and portable power supply" },
      { label: "Document preparation", value: "Keyword lookup, voice input, automatic document generation and one-click printing" },
      { label: "Connectivity", value: "Real-time upload with support for offline enforcement" },
      { label: "Template configuration", value: "Customisable templates" },
    ],
    description: 'The AGR-E10S agricultural enforcement investigation and evidence kit is a portable enforcement set combining a mobile enforcement terminal, tablet, body camera, portable printer, voice recorder and power bank. It supports dual-random inspection, on-site legal look-up, on-site document production, on-site evidence collection, preset document templates and product information queries, and delivers on-site document editing and printing, audio and video recording and evidence preservation.',
    sections: [
      { heading: 'Technology overview', text: 'The AGR-E10S agricultural enforcement investigation and evidence kit combines a mobile enforcement terminal, tablet, body camera, portable printer, voice recorder and power bank in one portable enforcement set. It supports dual-random inspection, on-site legal look-up, on-site document production, on-site evidence collection, preset document templates and product information queries, and delivers on-site document editing and printing, audio and video recording and evidence preservation.' },
      { heading: 'Core advantages', text: 'Standardisation\n• Supports standard enforcement document formats in line with regulatory requirements, with user-definable templates.\nJudicial validity\n• Full traceability and retrospective management throughout the process safeguards the judicial validity of enforcement data.\nIntelligence\n• Keyword quick search, intelligent voice entry, automatic document generation instead of handwriting, and one-button printing.\nReal-time capability\n• The portable design allows on-site enforcement records and documents to be uploaded in real time, and also supports offline operation.' },
      { heading: 'Applications', text: agrApplications },
    ],
  },
  'smart-agriculture': {
    parameters: [
      { label: "System architecture", value: "Based on a “124+N” architecture" },
      { label: "Core functions", value: "Agricultural data resource centre, agricultural cloud service management and command scheduling" },
      { label: "Spatial information", value: "GIS-based air-space-ground information management system" },
    ],
    description: 'The smart agriculture system follows a “1-2-4-N” architecture, building an agricultural data resource centre, an agricultural cloud service management platform and a command and dispatch platform to advance intelligent production, networked operation, data-driven management and online services. It covers supervision across the value chain and service through the whole process, using data to drive high-quality agricultural development.',
    sections: [
      { heading: 'Technology overview', text: 'The smart agriculture system follows a “1-2-4-N” architecture, building an agricultural data resource centre, an agricultural cloud service management platform and a command and dispatch platform to advance intelligent production, networked operation, data-driven management and online services. It covers supervision across the value chain and service through the whole process, using data to drive high-quality agricultural development.\nPlatform advantages\nIntelligent production — deepening the integration of information technology with agricultural production, building a GIS-based air-space-ground information management system, digitising land parcels, operating entities and other agricultural resources, and advancing agricultural IoT for precise management and automated control of crop farming and livestock and aquaculture.\nNetworked operation — deepening integration with rural business model innovation, focusing on production-sales matching and the integrated development of primary, secondary and tertiary rural industries, and accelerating same-city delivery, online and offline channels, multi-link rural e-commerce and online marketing for leisure agriculture.\nData-driven management — driving information-based reform of agricultural statistics, integrated supervision and resource transfer, aggregating administrative data so that data improves government supervision and services.\nOnline services — building a comprehensive agricultural information service system, gathering information service resources and innovating service mechanisms for both production and daily-life information services.' },
    ],
  },
  'farm-records': {
    parameters: [
      { label: "Clients", value: "Management platform, WeChat official account and mini-program" },
      { label: "Core functions", value: "Base management, input control, operation records, testing traceability and subsidy applications" },
      { label: "Spatial data", value: "Plot trajectory collection for planting subsidies" },
      { label: "Stock management", value: "Warehouse module monitors seed and pesticide stock" },
    ],
    description: 'The farm records management system consists of a management platform, a WeChat official account and a mini-program, forming a closed loop across the whole agricultural production process. Centred on operator information, it integrates base management, input control, operation records, testing traceability and subsidy applications, using linked data for precise agricultural management. The management platform focuses on macro supervision and analysis with operator information management, category configuration, multi-dimensional statistics and permission control; the WeChat account serves farmers for high-frequency tasks such as operation records, inventory and subsidy applications; and the mini-program is designed for collecting plot trajectories for planting subsidies, strengthening spatial data capture.',
    sections: [
      { heading: 'Technology overview', text: 'The farm records management system consists of a management platform, a WeChat official account and a mini-program, forming a closed loop across the whole agricultural production process. Centred on operator information, it integrates base management, input control, operation records, testing traceability and subsidy applications for precise management through linked data. The platform handles macro supervision and analysis; the WeChat account serves farmers; and the mini-program collects plot trajectories for planting subsidies.\nPlatform advantages\nFull-process digital management — unified operator information, precise plot trajectory capture and electronic operation records deliver traceability from production to sales and strengthen agricultural product safety control.\nIntelligent decision support — input analysis and yield statistics help decision makers produce crop-cycle advice and resource allocation plans.\nEfficient policy delivery — organic fertiliser and machinery subsidy modules close the loop from online application to review, letting farmers trigger the process from a mobile device with purchase records and reducing paper handling. Subsidy assessment supports compliance checks for government funding.\nMulti-terminal collaboration — the platform handles complex data while the WeChat account and mini-program suit field work; plot trajectories are collected in the mini-program and synchronised in real time for area calculation and subsidy payment.\nOptimised resource use — warehouse management monitors seed and pesticide stock and forecasts purchasing from historical data, while the supply-demand platform promotes regional sharing of agricultural inputs.' },
    ],
  },
  'agricultural-enforcement-platform': {
    parameters: [
      { label: "Clients", value: "Web management platform and Android application" },
      { label: "Core functions", value: "Case management, business queries, task scheduling and device management" },
      { label: "Mobile functions", value: "Mobile enforcement, random selection of inspection targets and inspectors, and electronic documents" },
      { label: "Data synchronisation", value: "Data sharing between web and mobile clients" },
    ],
    description: 'The integrated agricultural enforcement system is a comprehensive administrative enforcement platform comprising a web management platform and an Android application. It digitises enforcement procedures, intelligently manages supervised entities and visualises data analysis. Covering case management, business queries, task dispatch and device management, it supports mobile enforcement, dual-random inspection and electronic documents for enforcement in agriculture, animal husbandry and agricultural product quality and safety.',
    sections: [
      { heading: 'Technology overview', text: 'The integrated agricultural enforcement system is a comprehensive administrative enforcement platform with a web management platform and an Android application. It digitises enforcement procedures, intelligently manages supervised entities and visualises data analysis. Modules cover case management, business queries, task dispatch and device management, with support for mobile enforcement, dual-random inspection and electronic documents in agriculture, animal husbandry and agricultural product quality and safety.\nPlatform advantages\nIntegrated closed-loop management — web and mobile data are connected across the whole enforcement lifecycle, forming a task, execution, supervision and analysis loop.\nData-driven decisions — multi-dimensional statistics and real-time queries improve the precision and transparency of enforcement.\nFlexibility and extensibility — the modular design supports new functions such as additional supervision domains and fits different enforcement scenarios.\nCompliance and efficiency — electronic documents, dual-random inspection and discretion look-up reduce enforcement risk while streamlining the workflow.' },
    ],
  },
  'soil-survey': {
    parameters: [
      { label: "Core functions", value: "Base information management, expert formula recommendations, soil fertility data collection, reference data maintenance and system management" },
      { label: "Spatial information", value: "Integrated GIS map visualisation" },
      { label: "Data exchange", value: "Batch data import and export" },
      { label: "Survey scope", value: "Farmland soil fertility surveys, heavy metal pollution monitoring and soil-test-based fertilisation" },
    ],
    description: 'The soil fertility survey data system is a specialised system built around soil quality monitoring and agricultural resource management. It provides five core modules: base information management, expert fertiliser recommendations, fertility data collection, master data maintenance and system administration. It supports GIS-based records for corporate and individual planting bases, intelligent crop fertilisation recommendations based on soil testing, and complete data collection and analysis for arable land fertility surveys, heavy metal pollution monitoring and soil-testing formula fertilisation. Standardised data dictionaries and multi-dimensional fertility evaluation provide scientific assessment and improvement advice for agricultural authorities, research institutions and growers.',
    sections: [
      { heading: 'Technology overview', text: 'The soil fertility survey data system is built around soil quality monitoring and agricultural resource management. Five core modules cover base information management, expert fertiliser recommendations, fertility data collection, master data maintenance and system administration. It supports GIS-based records for corporate and individual planting bases, intelligent crop fertilisation recommendations based on soil testing, and data collection and analysis for arable land fertility surveys, heavy metal pollution monitoring and soil-testing formula fertilisation.\nPlatform advantages\nProfessional base management — classified records for corporate and individual operators with GIS map visualisation, providing comprehensive digital management for agricultural bases.\nIntelligent farming decisions — precise fertilisation plans and crop-cycle advice based on crop requirements, reducing environmental impact and improving the overall efficiency of agricultural resources.\nStandard data framework — national arable land quality evaluation standards are built in and master data dictionaries are maintained centrally, improving the accuracy and consistency of assessments.\nEfficient data collection — a range of professional electronic forms with batch import and export significantly improves efficiency and the automation of the workflow.' },
    ],
  },
  'market-testing': {
    parameters: [
      { label: "Clients", value: "Management backend, mobile application, merchant terminals and intelligent testing devices" },
      { label: "Core functions", value: "Merchant records, food safety testing and statistical analysis" },
      { label: "Access configuration", value: "Role-based functions with configurable menus and test parameters" },
      { label: "Result display", value: "Merchant screens display test results and qualification information" },
    ],
    description: 'The smart farmers’ market rapid testing system is a supervision platform for farmers’ markets. A management back end, mobile app, merchant terminals and intelligent testing devices work together to digitise the whole process from goods entering the market and testing through to sale. It integrates merchant records, food safety testing and statistical analysis, supports multi-role collaboration, and provides visual dashboards and intelligent alerts to improve market supervision efficiency and build a complete food safety traceability system.',
    sections: [
      { heading: 'Technology overview', text: 'The smart farmers’ market rapid testing system is a supervision platform for farmers’ markets. A management back end, mobile app, merchant terminals and intelligent testing devices work together to digitise the process from goods entering the market and testing through to sale. It integrates merchant records, food safety testing and statistical analysis, supports multi-role collaboration and provides visual dashboards and intelligent alerts.\nPlatform advantages\nFull-process supervision — traceable online from goods entering the market through testing to handling of non-conforming products.\nIntelligent testing — rapid testing of goods with automatic pass-rate and risk-trend statistics and real-time alerts.\nData-driven operation — one-click multi-dimensional reports (market, merchant, testing data) to support decisions.\nMobile convenience — the mini-program supports merchant registration, task execution and training assessment from anywhere.\nFlexible permissions — functions assigned by role, with configurable menus and testing parameters.\nTransparent disclosure — merchant screens display testing results and qualification information to build consumer trust.' },
    ],
  },
  'shfri-mfd02f': {
    parameters: [
      { label: "Detection method", value: "Spectroscopic, gas and radiation detection" },
      { label: "Spectral library", value: "Extensive database of flammable or explosive substances, organic solvents and hazardous chemicals" },
      { label: "Safety information", value: "MSDS information covering physical properties, protection, toxicology and firefighting measures" },
      { label: "Optional testing", value: "Optional trace substance test chips" },
    ],
    description: 'The SHFRI-MFD02F is a dedicated on-site fire scene screening instrument from the Shanghai Fire Research Institute of the Ministry of Emergency Management. It integrates spectral, gas and radioactivity detection to rapidly screen dangerous chemicals, flammable and explosive substances, controlled items, hazardous gases and potential radioactive conditions at fire scenes, providing alerts and important reference information for fire investigation and emergency response.',
    sections: [
      { heading: 'Technology overview', text: 'The SHFRI-MFD02F is a dedicated on-site fire scene screening instrument from the Shanghai Fire Research Institute of the Ministry of Emergency Management. It integrates spectral, gas and radioactivity detection for rapid screening of dangerous chemicals, flammable and explosive substances, controlled items, hazardous gases and potential radioactive conditions, with alerting and important reference information for fire investigation and emergency use.' },
      { heading: 'Core advantages', text: 'Accurate screening\n• Advanced spectral identification with a dedicated database of dangerous chemicals and flammable or explosive substances for fire scene screening.\n• An optional trace substance test chip supports on-site analysis of suspected trace materials.\nRugged and portable\n• A fully integrated, shock-resistant body that is rugged, portable and easy to operate.\n• Highly integrated design with excellent protection for complex environments.\nDesigned for fire scenes\n• A large chemical library covering an extensive library of flammable and explosive substances, common organic solvents and dangerous chemicals.\n• Screening of suspected items with detailed MSDS information on physical properties, protection, toxicology and firefighting measures for on-site judgement.\nConfigurable and widely applicable\n• Test fields: an extensive library of flammable and explosive substances, common organic solvents, dangerous chemicals and toxic gases.\n• On-site evidence: fingerprint, identity and electronic signature functions provide full traceability and solid evidence.' },
    ],
  },
  'ptr-tof-ms-6500-vocs': {
    parameters: [
      { label: "Response capability", value: "Real-time rapid online response" },
      { label: "Sample preparation", value: "No sample pre-separation required" },
      { label: "Form factor", value: "Fully integrated vehicle-ready design without an external backing pump" },
      { label: "Control terminal", value: "Built-in touch-screen computer" },
    ],
    description: 'This vehicle-mounted time-of-flight mass spectrometer is designed for real-time online monitoring of ambient air pollutants, hazardous chemicals at police scenes and toxic substances in water, with high sensitivity and measurement accuracy. It uses multi-functional full-spectrum photoionisation for VOCs and an in-house time-of-flight mass spectrometry system, supporting simultaneous detection of organic and inorganic gases without pre-separation and with rapid real-time online response. Its compact, shock-resistant construction suits a range of site conditions, and remote survey software visualises and analyses VOC concentrations.',
    sections: [
      { heading: 'Technology overview', text: 'This vehicle-mounted time-of-flight mass spectrometer is designed for real-time online monitoring of ambient air pollutants, hazardous chemicals at police scenes and toxic substances in water, with high sensitivity and measurement accuracy. It uses multi-functional full-spectrum photoionisation for VOCs with an in-house time-of-flight mass spectrometry system, supporting simultaneous detection of organic and inorganic gases without pre-separation and rapid real-time online response. The compact, shock-resistant construction suits a range of site conditions, and remote survey software visualises and analyses VOC concentrations.' },
      { heading: 'Core advantages', text: tofAdvantages },
      { heading: 'Applications', text: tofApplications },
    ],
  },
  'uvp-tof-ms-2500-lite': {
    parameters: [
      { label: "Test scope", value: "Broad spectrum of volatile organic compounds" },
      { label: "Sample preparation", value: "No sample pre-separation required" },
      { label: "Form factor", value: "Integrated vehicle-mounted design" },
      { label: "Control terminal", value: "Built-in touch-screen computer" },
    ],
    description: 'This real-time online time-of-flight mass spectrometer is based on soft ionisation mass spectrometry with proton transfer reaction and is widely used in environmental research, food and flavour science, biological research and medical research. Highly sensitive and requiring no pre-separation, it supports online quantitative analysis with multi-reagent ion sources. Its advantages include real-time full-spectrum VOC measurement, ultra-low detection limits, an integrated vehicle-mounted design and real-time trace analysis, serving atmospheric science, environmental monitoring, process monitoring, quality control, biomedical research, food and flavour science, security, medical diagnostics and petrochemical process monitoring.',
    sections: [
      { heading: 'Technology overview', text: 'This real-time online time-of-flight mass spectrometer is based on soft ionisation mass spectrometry with proton transfer reaction, widely used in environmental research, food and flavour science, biological research and medical research. Highly sensitive and requiring no pre-separation, it supports online quantitative analysis with multi-reagent ion sources. Advantages include real-time full-spectrum VOC measurement, ultra-low detection limits, an integrated vehicle-mounted design and real-time trace analysis, serving atmospheric science, environmental monitoring, process monitoring, quality control, biomedical research, food and flavour science, security, medical diagnostics and petrochemical process monitoring.' },
      { heading: 'Core advantages', text: tofAdvantages },
      { heading: 'Applications', text: tofApplications },
    ],
  },
  'zhz-bd950': {
    parameters: [
      { label: "Measurement modes", value: "Dynamic equivalence-point (DET), monotonic equivalence-point (MET) and preset endpoint (SET) titration" },
      { label: "Titration channels", value: "Dual-channel parallel titration" },
      { label: "Automation", value: "Automated batch sample sequence analysis with multi-port peripheral expansion" },
      { label: "Data storage", value: "Stores data and results directly on a network or in a LIMS" },
    ],
    description: 'The ZHZ-BD950 is a powerful electrochemical analyser with a wide range of measurement modes: dynamic equivalence point titration (DET), monotonic equivalence point titration (MET) and set endpoint titration (SET), plus measurement with ion-selective electrodes (MEAS CONC). It also offers monitored dosing (LQH) and parallel titration on two channels, and its software supports GMP/GLP and FDA requirements.',
    sections: [
      { heading: 'Technology overview', text: 'The ZHZ-BD950 is a powerful electrochemical analyser with a wide range of measurement modes: dynamic equivalence point titration (DET), monotonic equivalence point titration (MET), set endpoint titration (SET) and measurement with ion-selective electrodes (MEAS CONC). It provides monitored dosing (LQH) and dual-channel parallel titration, and its high-performance software supports GMP/GLP and FDA requirements.' },
      { heading: 'Core advantages', text: 'Parallel titration\n• Two dosing units or dispensers, two magnetic or propeller stirrers and two electrodes can be connected at the same time to run the same or different titrations in two different titration vessels.\n' + titratorAdvantages },
      { heading: 'Applications', text: titratorApplications },
    ],
  },
  'zhz-bd980': {
    parameters: [
      { label: "Titration channels", value: "Sequential measurement of the same or different titration reactions in two vessels" },
      { label: "Control terminal", value: "Full-colour touch-screen panel" },
      { label: "Automation", value: "Automated batch sample sequence analysis with multi-port peripheral expansion" },
      { label: "Data storage", value: "Stores data and results directly on a network or in a LIMS" },
    ],
    description: 'The ZHZ-BD980 is an all-in-one potentiometric titrator with a full-colour touch screen panel. Compact yet powerful, it can be extended to dual-channel measurement and offers a wide range of modes: dynamic equivalence point titration (DET), monotonic equivalence point titration (MET), set endpoint titration (SET), constant-pH titration (STAT) and measurement with ion-selective electrodes (MEAS CONC). Touch-screen operation meets GMP/GLP and FDA requirements.',
    sections: [
      { heading: 'Technology overview', text: 'The ZHZ-BD980 is an all-in-one potentiometric titrator with a full-colour touch screen panel. Compact but powerful, it can be extended for dual-channel measurement and supports dynamic equivalence point titration (DET), monotonic equivalence point titration (MET), set endpoint titration (SET), constant-pH titration (STAT) and measurement with ion-selective electrodes (MEAS CONC). Touch-screen operation meets GMP/GLP and FDA requirements.' },
      { heading: 'Core advantages', text: 'Dual-channel titration\n• Two dosing units or dispensers, two magnetic or propeller stirrers and two electrodes allow sequential measurement of the same or different titrations in two different vessels.\n' + titratorAdvantages },
      { heading: 'Applications', text: titratorApplications },
    ],
  },
  'zhz-bd855': {
    parameters: [
      { label: "Form factor", value: "Integrated automatic sample processor and titration analyser" },
      { label: "Measurement modes", value: "Dynamic equivalence-point (DET), monotonic equivalence-point (MET), preset endpoint (SET) and constant-pH (STAT) titration" },
      { label: "Automation", value: "Automated batch sequence analysis with end-to-end sample handling and dosing" },
      { label: "Data storage", value: "Stores data and results directly on a network or in a LIMS" },
    ],
    description: 'The ZHZ-BD855 potentiometric titrator is powerful and uses a newly integrated design that saves bench space. Sample handling, injection, titration and measurement are automated end to end, with dynamic equivalence point titration (DET), monotonic equivalence point titration (MET), set endpoint titration (SET) and constant-pH titration (STAT), plus measurement with ion-selective electrodes (MEAS CONC). The high-performance software supports GMP/GLP and FDA requirements.',
    sections: [
      { heading: 'Technology overview', text: 'The ZHZ-BD855 potentiometric titrator is powerful and uses a newly integrated design that saves bench space. Sample handling, injection, titration and measurement are fully automated, with dynamic equivalence point titration (DET), monotonic equivalence point titration (MET), set endpoint titration (SET) and constant-pH titration (STAT), plus measurement with ion-selective electrodes (MEAS CONC). Its high-performance software supports GMP/GLP and FDA requirements.' },
      { heading: 'Core advantages', text: 'Integrated design\n• The automatic sample processor and titration analyser are combined into one unit that significantly saves bench space compared with conventional titration setups without losing function or flexibility.\n' + titratorAdvantages },
      { heading: 'Applications', text: titratorApplications },
    ],
  },
  'zhz-fd917': {
    parameters: [
      { label: "Test scope", value: "Trace water content analysis" },
      { label: "Measurement modes", value: "Polarisation current and polarisation voltage" },
      { label: "Optional automation", value: "Supports an automatic multi-position Karl Fischer oven for batch sequence analysis" },
      { label: "Data storage", value: "Stores data and results directly on a network or in a LIMS" },
    ],
    description: 'The ZHZ-FD917 is an all-in-one Karl Fischer titrator for trace water content analysis. It offers polarisation current and polarisation voltage modes, and its high-performance software meets GMP/GLP and FDA requirements. The stirrer, reaction vessel, solvent management system and control panel are integrated into a compact unit that saves laboratory space. An optional driver and burette allow auxiliary solutions to be added, raising utilisation, and it handles both standard and aldehyde/ketone samples.',
    sections: [
      { heading: 'Technology overview', text: 'The ZHZ-FD917 is an all-in-one Karl Fischer titrator for trace water content analysis. It provides polarisation current and polarisation voltage modes, and its high-performance software meets GMP/GLP and FDA requirements. The stirrer, reaction vessel, solvent management system and control panel are integrated into a compact unit that saves laboratory space. An optional driver and burette allow auxiliary solutions to be added, improving utilisation, and it handles both standard and aldehyde/ketone samples.' },
      { heading: 'Core advantages', text: kfAdvantages },
      { heading: 'Applications', text: kfApplications },
    ],
  },
  'zhz-fd915': {
    parameters: [
      { label: "Test scope", value: "Routine macro water content analysis" },
      { label: "Measurement modes", value: "Polarisation current and polarisation voltage" },
      { label: "Optional automation", value: "Supports an automatic multi-position Karl Fischer oven for batch sequence analysis" },
      { label: "Data storage", value: "Stores data and results directly on a network or in a LIMS" },
    ],
    description: 'The ZHZ-FD915 is an all-in-one Karl Fischer titrator for macro water content analysis. It offers polarisation current and polarisation voltage modes with powerful testing functions, and its high-performance software meets GMP/GLP and FDA requirements. The driver, burette, stirrer, reaction vessel, solvent management system and control panel are integrated into a compact unit that saves laboratory space. An optional driver and burette allow auxiliary solutions to be added, and it handles both standard and aldehyde/ketone samples.',
    sections: [
      { heading: 'Technology overview', text: 'The ZHZ-FD915 is an all-in-one Karl Fischer titrator for macro water content analysis. It provides polarisation current and polarisation voltage modes with powerful testing functions, and its high-performance software meets GMP/GLP and FDA requirements. The driver, burette, stirrer, reaction vessel, solvent management system and control panel are integrated into a compact unit that saves laboratory space. An optional driver and burette allow auxiliary solutions to be added, and it handles both standard and aldehyde/ketone samples.' },
      { heading: 'Core advantages', text: kfAdvantages },
      { heading: 'Applications', text: kfApplications },
    ],
  },
  'zhz-fd882': {
    parameters: [
      { label: "Measurement methods", value: "Coulometric and volumetric Karl Fischer titration" },
      { label: "Control terminal", value: "Software or touch-screen control" },
      { label: "Optional automation", value: "Supports an automatic multi-position Karl Fischer oven; compatible with aldehyde and ketone samples" },
      { label: "Data storage", value: "Stores data and results directly on a network or in a LIMS" },
    ],
    description: 'The distinguishing feature of the ZHZ-FD882 Karl Fischer titrator is that it supports both coulometric and volumetric Karl Fischer methods. It is the best choice when samples span a very wide water content range, spanning trace moisture to high water content. Controlled by software or the touch screen, both methods can be run at the same time. An optional driver and burette allow auxiliary solutions to be added, and it handles both standard and aldehyde/ketone samples.',
    sections: [
      { heading: 'Technology overview', text: 'The ZHZ-FD882 Karl Fischer titrator supports both coulometric and volumetric Karl Fischer water determination. It is the best choice when samples span a very wide water content range, spanning trace moisture to high water content. Controlled by software or the touch screen, both methods can run simultaneously. An optional driver and burette allow auxiliary solutions to be added, and it handles both standard and aldehyde/ketone samples.' },
      { heading: 'Core advantages', text: kfAdvantages },
      { heading: 'Applications', text: kfApplications },
    ],
  },
  'fd-f1160': {
    description: 'This portable intelligent rapid testing instrument combines multi-technology detection with intelligent case management. It covers food and drug safety and the ecological environment across multiple categories of common hazardous substances, including pesticide residues, illegal additives, food quality, veterinary drug residues, mycotoxins, animal diseases, water, soil, air and noise. Its in-house investigation data management system delivers a closed loop of on-site testing, intelligent interpretation, document generation, evidence solidification and case support.',
    parameters: [
      { label: "Coverage", value: "Covers multiple hazard categories across food & drug safety and ecological environment" },
      { label: "Form factor", value: "Rugged, shock-resistant magnesium-aluminium alloy unibody" },
      { label: "Smart guidance", value: "Android touch system with step-by-step text, image and video guidance" },
      { label: "Case workflow", value: "Built-in investigation management system generating enforcement documents on site" },
    ],
    sections: [
      { heading: 'Technology and core principle', text: 'This portable intelligent rapid testing instrument combines multi-technology detection with intelligent case management. It covers food and drug safety and the ecological environment across multiple categories of common hazardous substances, including pesticide residues, illegal additives, food quality, veterinary drug residues, mycotoxins, animal diseases, water, soil, air and noise. Its in-house investigation data management system delivers a closed loop of on-site testing, intelligent interpretation, document generation, evidence solidification and case support.' },
      { heading: 'Dual-domain coverage in one instrument', text: 'Spectrophotometric and colloidal gold modules cover food and drug safety and the ecological environment, including pesticide residues, illegal additives, food quality, veterinary drug residues, mycotoxins, animal diseases, water, soil, air and noise. One instrument replaces several single-function devices, greatly reducing the equipment carried to site and fitting comprehensive public-interest litigation investigation.' },
      { heading: 'Magnesium-aluminium body, ready anywhere', text: 'A magnesium-aluminium unibody housing is robust, shock-resistant and light, and the compact size needs no installation or commissioning. It can be taken into fields, production workshops, forest areas and rivers and remote stations, and testing starts as soon as the case is opened.' },
      { heading: 'Intelligent touch screen with video guidance', text: 'A large HD touch screen runs Android with a phone-like, intuitive workflow, and test pages provide step-by-step guidance through text, images and video that can be followed while operating. Front-line officers need no testing background to master it quickly.' },
      { heading: 'Built-in regulations, compliant and traceable results', text: 'Results are judged automatically against relevant national regulations, and a built-in legal database allows the basis to be checked at any time for consistent, compliant conclusions. Accuracy is high, data is stored encrypted and the whole process is traceable, so conclusions can serve directly as enforcement reference.' },
      { heading: 'Investigation and case handling in one', text: 'The in-house investigation data management system provides task classification guidance, real-time data collection, process document production, equipment management and investigation statistics. Test reports, interview records, inspection records and investigation reports can be generated with one click and printed and signed on site, turning test data into case material that supports later prosecution.' },
      { heading: 'Typical applications', text: 'Procuratorial system: on-site investigation and evidence collection in food and drug safety and the ecological environment for public-interest litigation, supporting rapid case filing and evidence preservation.\nMarket supervision: on-site sampling of food and drugs, screening for illegal additives, mobile enforcement at farmers’ markets and manufacturing sites.\nEcology and environment: rapid on-site monitoring of water, soil and air, and emergency investigation and evidence collection for pollution incidents.\nAgriculture and rural affairs: agricultural product quality and safety testing, livestock and poultry disease screening, on-site investigation of the agricultural environment.\nFront-line enforcement: mobile testing by township enforcement teams, case work in remote areas and routine patrol testing.\nEmergency response: rapid on-site testing and evidence preservation for food safety and environmental pollution incidents.' },
    ],
  },
  'efd-f1150': {
    description: 'The FD-F1150 next-generation food safety analyser is optimised for on-site rapid testing. It combines spectrophotometric and colloidal gold detection in an integrated case design with an intelligent operating system and dedicated data management back end, delivering a closed loop of on-site sampling, rapid testing, data upload and full traceability—a cost-effective solution for food safety screening in many settings.',
    parameters: [
      { label: "Detection platforms", value: "Combined spectrophotometric and colloidal gold platforms with parallel channels" },
      { label: "Form factor", value: "Water-, pressure-, impact- and corrosion-resistant integrated portable case" },
      { label: "Print output", value: "Built-in miniature thermal label printer with external standard report printing" },
      { label: "Security & traceability", value: "State-grade data encryption with GPS/BeiDou positioning and wireless upload" },
    ],
    sections: [
      { heading: 'Technology and core principle', text: 'The FD-F1150 is optimised for on-site rapid testing, combining spectrophotometric and colloidal gold detection in an integrated case design with an intelligent operating system and dedicated data management back end. It delivers a closed loop of on-site sampling, rapid testing, data upload and full traceability as a cost-effective food safety screening solution.' },
      { heading: 'Multi-channel parallel testing for faster batch screening', text: 'Multiple independent channels, each with independent temperature and light control, support simultaneous testing of multiple batches and items—raising throughput for high-volume settings such as farmers’ markets and central distribution.' },
      { heading: 'Two technology platforms, broad routine indicators', text: 'Spectrophotometric and colloidal gold detection cover pesticide residues, misused additives, non-food chemicals, veterinary drug residues, biotoxins and antibiotics among broad routine indicators, meeting core food safety screening needs in one instrument.' },
      { heading: 'Three-proof design, ready anywhere', text: 'The water-, pressure-, impact- and corrosion-resistant case design is hand-carried and fits vehicles, outdoor use and locations without power. The built-in large battery supports extended off-grid operation without external power for genuine mobile testing.' },
      { heading: 'Full-lamination HD touch screen', text: 'A full-lamination HD touch screen is dust and dirt resistant for field conditions. The open-source intelligent operating system is smooth and intuitive, and module status indicators make the operating state clear at a glance, so front-line staff need no specialist background.' },
      { heading: 'State-grade encryption, fully traceable data', text: 'State-grade encryption protects test data. Built-in GPS/BeiDou positioning binds records automatically to the sampling location, and Bluetooth, WiFi and cellular networks communication uploads data to the management system in real time for full traceability and supervision.' },
      { heading: 'Multiple print outputs, certificates on site', text: 'A built-in miniature thermal printer prints results and sample QR labels immediately, and an external A4 printer produces standard reports, so evidence can be issued on site and enforcement or self-inspection is faster.' },
      { heading: 'Typical applications', text: 'Supervision and enforcement: front-line sampling by market supervision bureaux, on-site food and drug inspection, mobile testing at township offices.\nDistribution: entry testing at farmers’ markets, self-inspection by supermarkets, sampling in cold-chain logistics.\nProduction: incoming material acceptance, in-process control and finished-product self-inspection.\nCatering: ingredient screening for school and kindergarten canteens, workplace canteens and restaurant chains.\nEvent assurance: food safety assurance at major events and emergency screening in food safety incidents.' },
    ],
  },
  'fd-fs3000': {
    description: 'The FD-FS3000 microfluidic PCR detector was developed for the difficulties of on-site molecular testing. Using a microfluidic chip with pre-embedded reagents, it performs the whole process automatically—one loading step, fully enclosed reaction, automatic analysis and fast results. Without laboratory conditions or specialist operation it accurately tests meat adulteration, animal-derived ingredients, foodborne pathogens and GMO items.',
    parameters: [
      { label: "Test scope", value: "Meat adulteration, animal-derived ingredients, foodborne pathogens and GMO items" },
      { label: "Detection principle", value: "Microfluidic chip with pre-embedded reagents in a fully enclosed reaction system" },
      { label: "Workflow", value: "Single sample loading with fully automated amplification and result analysis" },
      { label: "Connectivity & expansion", value: "WiFi, Bluetooth, Ethernet and USB connectivity with remote software item upgrades" },
    ],
    sections: [
      { heading: 'Technology and core principle', text: 'The FD-FS3000 was developed for the difficulties of on-site molecular testing. Using a microfluidic chip with pre-embedded reagents it performs the whole process automatically—one loading step, fully enclosed reaction, automatic analysis and fast results. Without laboratory conditions or specialist operation it accurately tests meat adulteration, animal-derived ingredients, foodborne pathogens and GMO items.' },
      { heading: 'Pre-embedded reagents, fully enclosed against contamination', text: 'All reagents are pre-packaged in the microfluidic chip, so there is no manual preparation or reagent addition and the reaction system stays closed, avoiding aerosol contamination and manual error. Results are stable and reliable with a much lower risk of false positives.' },
      { heading: 'One loading step, multiplex parallel testing', text: 'A single loading step is enough: the instrument distributes the sample evenly to multiple independent reaction zones to test several items simultaneously. Reactions are uniform and results controllable for multi-indicator screening.' },
      { heading: 'Fully automatic, rapid on-site results', text: 'Sample distribution, nucleic acid amplification, signal detection and result analysis run automatically without supervision, delivering rapid automated results—greatly shortening the testing cycle for enforcement and emergency response.' },
      { heading: 'Portable touch operation', text: 'A compact HD touch screen provides an intuitive interface. The compact instrument is easy to carry and needs no laboratory equipment, so it can be deployed quickly at slaughterhouses, farmers’ markets, ports and front-line stations.' },
      { heading: 'Flexible data management and extensible items', text: 'WiFi, Bluetooth, Ethernet and USB communication allow data export to a USB drive and one-click screen capture. Software supports remote updates and new items such as pathogens and GMO testing can be added as needed.' },
      { heading: 'Typical applications', text: 'Supervision and enforcement: on-site sampling for meat adulteration, special campaigns on meat products, and rapid identification of counterfeit or inferior meat.\nAgriculture and rural affairs: on-site quarantine of livestock and poultry diseases, African swine fever prevention and screening, animal-derived ingredient supervision, sampling at slaughter and processing sites.\nSlaughter and processing: self-inspection at slaughterhouses, raw material acceptance and in-process quality control.\nFood manufacturing: authenticity testing of meat raw materials, product quality control and adulteration risk control.\nPorts and front-line stations: entry-exit meat quarantine, mobile testing at front-line supervision stations and emergency screening in food safety incidents.' },
    ],
  },
  'fe-f1120': {
    parameters: [
      { label: "Detection method", value: "Spectrophotometry with independent temperature and light control across parallel channels" },
      { label: "Form factor", value: "Three-proof portable integrated case ready for immediate field testing" },
      { label: "Positioning & upload", value: "Built-in GPS/BeiDou positioning with multi-mode wireless real-time upload" },
      { label: "Print output", value: "Built-in miniature thermal printer for instant labels and external report printing" },
    ],
    description: 'The FE-F1120 multi-parameter water quality analyser is optimised for on-site water testing. It uses spectrophotometric detection with an intelligent operating system and data platform, combining a three-proof portable design with multi-channel high-throughput testing to deliver a closed loop of on-site sampling, rapid testing, data upload and full traceability, complementing laboratory instruments and greatly reducing testing time and cost.',
    sections: [
      { heading: 'Technology and core principle', text: 'The FE-F1120 is optimised for on-site water testing. It uses spectrophotometric detection with an intelligent operating system and data platform, combining a three-proof portable design with multi-channel high-throughput testing for a closed loop of on-site sampling, rapid testing, data upload and full traceability, complementing laboratory instruments and greatly reducing testing time and cost.' },
      { heading: 'Multi-channel parallel testing for efficient batch screening', text: 'Multiple independent channels, each with independent temperature and light control, support simultaneous testing of multiple batches and indicators—raising throughput for large-scale water surveys and multi-point simultaneous testing.' },
      { heading: 'Three-proof integrated case, ready anywhere', text: 'A water-, pressure-, impact- and corrosion-resistant case design is hand-carried and fits vehicles, outdoor use and locations without power. Testing starts as soon as the case is opened, with no installation or commissioning—genuine mobile water testing.' },
      { heading: 'Full-lamination HD touch screen', text: 'A full-lamination HD touch screen is dust and dirt resistant for outdoor conditions. Module status indicators make the operating state clear and the workflow is intuitive, so front-line officers need no specialist background.' },
      { heading: 'Positioning and multi-mode communication', text: 'Built-in GPS/BeiDou positioning binds records automatically to the sampling location, and Bluetooth, WiFi, wired LAN and cellular networks communication upload data to the management system in real time for traceability and statistics that support digital water supervision.' },
      { heading: 'Multiple print outputs, certificates on site', text: 'A built-in miniature thermal printer prints results and sample QR labels immediately, and an external A4 printer produces standard reports for on-site evidence and faster enforcement or investigation.' },
      { heading: 'Typical applications', text: 'Ecological enforcement: on-site testing for water environment enforcement, sampling at discharge outlets and emergency investigation of water pollution incidents.\nWater resources and utilities: rapid on-site screening of surface water, groundwater and drinking water sources.\nFront-line supervision: mobile testing by township environmental and water stations, on-site investigation of rural drinking water safety.\nIndustrial self-inspection: self-checking of factory wastewater discharge and routine monitoring of plant water environments.\nEmergency monitoring: emergency testing for sudden water pollution incidents and water environment assurance for major events.' },
    ],
  },
  'school-morning-check': {
    description: 'Designed for pre-shift staff access control in school and institutional canteens, this contactless terminal completes staff identity verification, dual-side hand hygiene photography, symptom inquiry and health-certificate validity checks before kitchen entry. Records sync automatically to the shared campus food-safety ledger and flag exceptions for supervisor review.',
    parameters: [
      { label: 'Core functions', value: 'Staff identity verification, front/back hand photography, health inquiry and certificate expiry alerts' },
      { label: 'Installation', value: 'Countertop or wall-mounted all-in-one terminal tailored for canteen changing rooms and kitchen entrances' },
      { label: 'Exception workflow', value: 'Instant voice prompts on health or certificate anomalies, pushing alerts to the food-safety officer for review' },
      { label: 'Ledger integration', value: 'Check-in photos and attendance logs sync automatically to the smart canteen platform for daily traceability' },
    ],
    sections: [
      { heading: 'Contactless one-stop morning screening', text: 'Replaces manual visual checks and paper sign-in sheets that are prone to omissions or back-dating. Guided by clear voice and visual prompts, kitchen staff complete face check-in, dual-side hand macro photography and symptom confirmation in a single streamlined step.' },
      { heading: 'Dynamic health-certificate expiry tracking', text: 'Synchronised with staff profiles on the supervision platform, the terminal automatically checks whether each worker’s health certificate is valid, issuing early renewal reminders before expiry and flagging expired credentials prior to shift start.' },
      { heading: 'Hand hygiene capture with human review', text: 'Built-in illuminated cameras capture clear palm and back-of-hand images to help identify cuts, jewellery or hygiene risks. Flagged records are routed to the on-site food-safety officer to confirm reassignment or clearance with full auditability.' },
      { heading: 'Flexible entrance mounting & offline caching', text: 'Compact housing supports desktop placement, floor stands or wall mounting, with optional door-lock relay integration so kitchen doors unlock after compliant check-in. Local caching preserves records during temporary network fluctuations.' },
      { heading: 'Typical applications', text: 'Primary, secondary and kindergarten canteens: daily pre-shift health screening for chefs, prep staff and cleaners.\nUniversity dining centres: unified credential tracking across multiple catering stalls and contractors.\nCentral kitchens & collective caterers: rapid pre-shift check-in and centralised digital health archives.' },
    ],
  },
  'school-sample-station': {
    description: 'Built for standardised per-meal food retention in school canteens, integrating visual dish recognition assistance, electronic weighing, operator verification and one-click adhesive QR label printing. Ideal for schools upgrading existing compliant refrigerated cabinets, replacing handwritten stickers with traceable digital retention logs.',
    parameters: [
      { label: 'Core functions', value: 'Dish photo & recognition assistance, automated weighing, operator sign-in and instant QR label printing' },
      { label: 'Retrofit friendly', value: 'Pairs seamlessly with existing compliant refrigerated cabinets via QR compartment binding' },
      { label: 'Error prevention', value: 'Prompts immediately if sample weight is insufficient or scheduled menu dishes are missing' },
      { label: 'Closed-loop ledger', value: 'Links daily menus, meal periods, retention timestamps and scheduled disposal reminders to the platform' },
    ],
    sections: [
      { heading: 'Photo, weigh and print in one step', text: 'Eliminates illegible or incomplete handwritten labels during peak meal service. After operator sign-in, placing a sample container on the scale captures a dish photo, records net weight and prints an oil- and moisture-resistant QR label automatically.' },
      { heading: 'Menu-linked completeness & weight checks', text: 'Cross-checks against the day’s published menu to highlight unretained dishes on screen, and prompts staff to top up if a sample falls short of regulatory weight requirements.' },
      { heading: 'Protects existing refrigeration investments', text: 'Schools that already own compliant refrigerated cabinets can deploy the AI sample station standalone to achieve full digital weighing, labelling, storage registration and disposal reminders without replacing serviceable cabinets.' },
      { heading: 'Kitchen-ready stainless steel construction', text: 'Easy-to-clean stainless-steel body with a large-font touch interface designed for front-line kitchen staff, requiring no computer background for daily retention and disposal logging.' },
      { heading: 'Typical applications', text: 'Existing school canteen upgrades: adding digital weighing, photography and QR labelling while retaining existing refrigerators.\nDistrict-wide standardisation: unifying label formats, weight verification rules and online inspection dashboards.\nCollective meal suppliers: batch-linked sample retention traceable to ingredient test reports.' },
    ],
  },
  'school-sample-cabinet': {
    description: 'An intelligent dual-door refrigerated cabinet purpose-built for controlled meal sample storage in school canteens. Combines authorised electronic door access, compartmentalised refrigeration, continuous temperature monitoring, door-event logging and scheduled disposal reminders to prevent mixed storage, unauthorised access or unnoticed cooling loss.',
    parameters: [
      { label: 'Cabinet structure', value: 'Dual-door glass-window refrigerated compartments organised by date and meal period' },
      { label: 'Access control', value: 'Authorised staff identity verification for electronic unlocking with full door-event audit logs' },
      { label: 'Thermal monitoring', value: 'Continuous internal temperature telemetry with instant alerts for temperature drift, ajar doors or power loss' },
      { label: 'Retention lifecycle', value: 'Automated retention timer flagging premature removal and pushing scheduled disposal reminders' },
    ],
    sections: [
      { heading: 'Authorised electronic unlocking prevents misuse', text: 'Replaces ordinary household fridges where samples risk being mixed with raw ingredients or opened by unauthorised personnel. Only designated retention staff and food-safety officers can unlock compartments, recording operator, timestamp and purpose on every access.' },
      { heading: 'Continuous temperature telemetry & outage alerts', text: 'Built-in sensors log real-time refrigeration curves around the clock. If cooling drifts out of range, a door is left ajar or power fails over a weekend, instant alerts notify canteen managers to protect sample integrity.' },
      { heading: 'Clear meal-period compartments & disposal prompts', text: 'Transparent tempered-glass doors and labelled shelves let principals and inspectors verify sample presence visually without opening the cabinet; automated reminders prompt compliant disposal once the mandatory retention window expires.' },
      { heading: 'Optional overhead camera linkage', text: 'Can be paired with an overhead wide-angle camera that records video clips whenever cabinet doors open, binding QR labels, temperature curves and visual loading evidence together.' },
      { heading: 'Typical applications', text: 'Standardised school canteen construction: meeting regulatory requirements for dedicated, access-controlled and temperature-logged retention storage.\nPairing with existing label printers: closing the cold-storage security loop for schools that already print retention labels.\nDistrict remote oversight: real-time online visibility into cabinet status, temperature curves and daily retention compliance.' },
    ],
  },
  'school-sample-workstation': {
    description: 'A flagship all-in-one campus retention workstation integrating the AI sample station and the dual-door refrigerated retention cabinet into a single stainless-steel unit. Streamlines operator sign-in, dish photography, weight verification, QR label printing, linked door unlocking, temperature telemetry and scheduled disposal in one compact footprint.',
    parameters: [
      { label: 'Integrated design', value: 'Right-side touch weighing, camera and label station combined with a left-side dual-door refrigerated cabinet' },
      { label: 'End-to-end workflow', value: 'Dish recognition, weight check, QR labelling, linked unlocking, temperature logging and disposal in one unit' },
      { label: 'Multi-layer evidence', value: 'Links macro dish photos, operator check-in, overhead loading video and continuous temperature logs' },
      { label: 'Deployment simplicity', value: 'Single power and network connection saves retention-room floor space and eliminates multi-vendor wiring' },
    ],
    sections: [
      { heading: 'Print-to-unlock workflow speeds up service peaks', text: 'Eliminates walking back and forth between a separate scale counter and refrigerator. As soon as a sample passes weight verification and prints its QR label on the right console, the corresponding refrigerated compartment unlocks on the left.' },
      { heading: 'Space-saving food-grade stainless cabinetry', text: 'Integrates touch terminal, dish camera, precision scale, thermal label printer, electronically locked dual-door refrigerator and overhead security camera into one clean enclosure requiring just one power outlet and network link.' },
      { heading: 'Tamper-evident lifecycle from storage to disposal', text: 'Every sample box binds dish name, net weight, operator, shelf slot, continuous refrigeration curve and expiry disposal scan into one record, flagging any premature door access during the mandatory retention period.' },
      { heading: 'Direct sync with school and regulator dashboards', text: 'Daily breakfast, lunch and dinner retention progress syncs live to school leadership and education/market-supervision dashboards, turning food retention rules into verifiable daily practice.' },
      { heading: 'Typical applications', text: 'Newly built or refurbished central school canteens: turnkey single-unit deployment without sourcing separate scales, printers and fridges.\nModel smart-canteen showcase sites: clean integrated industrial design with transparent compartment inspection.\nMulti-campus school groups: unified hardware-software standard for group-wide meal retention oversight.' },
    ],
  },
  'school-edge-box': {
    description: 'A fanless industrial AI edge computing box built for smart school kitchen upgrades. Connects directly to existing kitchen IP cameras and NVRs to perform local real-time visual inspection—assisting detection of missing chef hats or masks, unauthorized entry into prep rooms, improper behaviour and after-hours pest movement for staff review.',
    parameters: [
      { label: 'Camera compatibility', value: 'Supports mainstream video stream protocols to reuse existing school kitchen IP cameras and NVRs' },
      { label: 'Detection scenarios', value: 'Assists detection of missing hats/masks, unauthorised prep-room entry, improper conduct and night-time anomalies' },
      { label: 'Industrial enclosure', value: 'Fanless all-metal passive-cooled chassis built for continuous operation in warm utility cabinets' },
      { label: 'Review workflow', value: 'Local edge inference filters noise and uploads concise snapshot clips for human review and closure' },
    ],
    sections: [
      { heading: 'Reuses existing cameras without rewiring', text: 'Pulls video streams directly from existing canteen cameras or recorders over the local network via standard protocols—no wall trenching or camera replacement required to upgrade passive CCTV into active smart oversight.' },
      { heading: 'Focused on high-priority kitchen hygiene risks', text: 'Monitors cooking, cutting, cold-dish prep and dishwashing zones for missing chef caps or masks, smoking, unauthorised entry into clean prep rooms, and after-hours intrusion or rodent activity after lights-out.' },
      { heading: 'Prompt first, human review second', text: 'Designed around practical canteen operations: suspected anomalies trigger timely on-site or mobile prompts for immediate correction, while food-safety officers review snapshots to confirm valid issues or dismiss false positives.' },
      { heading: 'Bandwidth-friendly local inference & fanless reliability', text: 'Video streams are analysed locally on the edge unit without saturating school internet bandwidth; only event snapshots are uploaded. Sealed aluminium fin cooling resists dust and moisture for unattended operation.' },
      { heading: 'Typical applications', text: 'Bright-kitchen CCTV upgrades: turning passive recording into proactive hygiene risk discovery.\nContract caterer daily supervision: providing objective timestamped visual logs for school logistics teams.\nDistrict-level safety networks: edge units at each school feeding verified event summaries to municipal oversight platforms.' },
    ],
  },
  'school-food-safety-platform': {
    description: 'An integrated digital supervision platform uniting school administrators, canteen operators and education/market-supervision authorities on one shared ledger. Connects daily staff morning checks, ingredient ticket verification, rapid pesticide testing, per-meal sample retention, kitchen AI vision, environmental IoT alerts and menu disclosure.',
    parameters: [
      { label: 'Collaborative portals', value: 'School management portal, canteen field terminal/mobile app, regulator dashboard and parent disclosure view' },
      { label: 'Core workflows', value: 'Morning check-in, receiving tickets, rapid testing, meal retention, kitchen vision, IoT alerts and principal meal logs' },
      { label: 'Hardware openness', value: 'Natively links ZHZ check-in, retention, rapid-test and edge boxes while supporting third-party device integration' },
      { label: 'Deployment modes', value: 'Cloud SaaS for single schools or private on-premises deployment for district education bureaux and groups' },
    ],
    sections: [
      { heading: 'Technology overview', text: 'The AI smart school canteen supervision platform unites schools, caterers and regulators on one shared operational ledger.\nPlatform advantages\nUnified multi-device timeline — automatically aggregates records from morning check-in terminals, rapid food testers, smart retention cabinets, kitchen AI edge boxes and environmental sensors onto one daily service timeline.\nRole-tailored collaboration — front-line kitchen screens use simple guided steps for tickets, tests and labels; school portals streamline daily/weekly/monthly safety checklists and principal meal-accompaniment logs; regulator views track district-wide closure rates.\nBatch-level traceability — trace rapid tests by ingredient batch and supplier certificate, retention samples by meal period and refrigeration curve, and public disclosures by service date.\nOpen phased rollout — supports step-by-step adoption and reuses existing cameras, scales and testing instruments across single schools or district-wide deployments.' },
    ],
  },
}
