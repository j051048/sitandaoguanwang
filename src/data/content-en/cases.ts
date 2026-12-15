/** 案例（应用实践）的英文内容（B5 批次），含现场照片图注。 */
export type CaseEn = {
  description?: string
  location?: string
  sections?: { heading?: string; text: string }[]
  gallery?: string[]
}

export const caseEn: Record<string, CaseEn> = {
  'xiamen-farm-records': {
    description: 'Built around farm operation records and operator information, three connected clients close the loop between base management, input control, operation records, testing traceability and planting subsidy applications. The platform has run successfully in Xiamen, and its experience was presented at the Ministry of Agriculture and Rural Affairs as a national good practice.',
    location: 'Fujian · Xiamen',
    sections: [
      { heading: 'Background and front-line challenges', text: 'In traditional agricultural management, operators such as households, family farms and cooperatives are widely dispersed and farm records remain on paper, with common problems including late recording, mismatches between input stock and actual use, and untraceable flows. Subsidies for organic fertiliser and machinery also relied heavily on manual site verification and paper applications, leading to long review cycles, large volumes of paperwork and area measurement errors. Building a digital supervision loop that is easy for farmers to use while giving regulators real-time, truthful data became the central task for digital agriculture in Xiamen.' },
      { heading: 'Three-client closed-loop architecture', text: 'ZHZ Tech designed a three-client architecture around local conditions in Xiamen: a web management platform, a WeChat account for farmers and a WeChat mini-program for field verification.\n\n• Management platform (web): macro supervision and multi-dimensional analysis, with operator information management, district-wide input usage warnings, production area statistics and fine-grained permissions, presented on visual dashboards for decision makers.\n• WeChat official account (farmers): designed for high-frequency field tasks with a simple interface, letting farmers record sowing, fertilising and spraying, scan inputs in and out of the warehouse and apply for subsidies online without installing an app.\n• WeChat mini-program (field verification): built for spatial data collection on subsidised plots; using high-precision phone positioning, verification staff walk the field boundary once to capture the plot polygon and calculate the area automatically.' },
      { heading: 'Five core modules and key advantages', text: '1. Full-process digital traceability: unified operator information, precise plot trajectories and real-time records provide trustworthy traceability from production to sale.\n2. Intelligent decision support: historical input data and pesticide use cycles let the system remind farmers of pre-harvest intervals and give managers regional yield estimates and input supply-demand advice.\n3. Online delivery of agricultural policy: the organic fertiliser and machinery subsidy modules close the loop from online application through plot verification to fund approval; farmers submit purchase evidence from a mobile device and approval efficiency improves by more than 70%.\n4. Flexible multi-terminal collaboration: the platform handles complex back-office data while mobile clients suit hot, bright field conditions, greatly lowering the barrier for farmers.\n5. Better use of agricultural resources: warehouse management warns in real time about banned or restricted pesticide stock and encourages regional sharing of green inputs.' },
      { heading: 'Hardware linkage and one-product-one-code certificates', text: 'The platform is more than software: it connects closely with ZHZ Tech portable agricultural product safety testing devices. Before harvest, farmers or testers complete a rapid residue screen and, once it passes, print a “edible agricultural product certificate (one product, one code)” with an anti-counterfeit QR code from a Bluetooth portable printer. Consumers and buyers can scan the code to reach the plot of origin, spraying records and rapid-test report for that batch—records in the field, a certificate at market and traceability at source.' },
      { heading: 'Results and experience sharing', text: 'The Xiamen farm records platform has run stably across all districts for several years, serving thousands of agricultural operators and leading enterprises and covering tens of thousands of mu of vegetables, fruit, rice and other major crops. Because the solution proved practical in resolving front-line problems, its digital collaboration experience was presented at the Ministry of Agriculture and Rural Affairs as a national good practice.' },
      { heading: 'Platform training and rollout', text: 'The company developed the farm records platform in-house and pairs it with precise testing devices, helping the agriculture bureau implement the one-product-one-code traceability system and enabling enterprises to establish traceability points with less effort.' },
    ],
  },
  'public-security-application': {
    description: 'Addressing on-site investigation and case work in police food-drug-environment enforcement, the multi-function trace evidence workstation is deeply integrated with a digital management system to deliver on-site sampling, immediate analysis, full traceability and evidence preservation.',
    location: 'Police academies and public security units at provincial, municipal and county level',
    sections: [
      { heading: 'Operational pain points and technical needs', text: 'Food-drug-environment investigation covers food safety, counterfeit and substandard drugs, intellectual property, the ecological environment and biosafety. Substances involved in cases are extremely well concealed and may be hidden, diluted or destroyed quickly. Traditional case work relies on sending samples to third-party laboratories and often takes days or weeks to produce a report, which cannot meet the tactical need to identify a suspect and seize evidence at the scene. Records kept by different investigators are also inconsistent, leaving weaknesses in the chain of evidence.' },
      { heading: 'An end-to-end investigation platform', text: 'ZHZ Tech built a complete system for food-drug-environment investigation teams combining on-site rapid testing equipment with a case data management platform. The back-end platform uses big data analysis to integrate key locations, historical leads, a chemical library and test reports, forming dynamic risk models for people and behaviour. In the field, the EFD-F-Pro trace evidence workstation—integrating Raman spectroscopy, a spectrophotometer and a colloidal gold module—allows officers to identify illegal additives such as sildenafil, phenolphthalein, diclofenac sodium and industrial dyes within minutes of seizure.' },
      { heading: 'Evidence preservation and full traceability', text: 'Because courts examine evidence strictly, the equipment provides more than test data: fingerprint recognition, face capture, second-generation ID card reading, multi-angle photography and electronic signature are integrated. Every on-site test generates a tamper-resistant, time-stamped report, and data is transmitted encrypted over a private network back to the platform, so that discovery, extraction, screening and transfer for prosecution are fully recorded and the evidence chain is closed.' },
      { heading: 'Training demonstration and operational use', text: 'ZHZ Tech has established food-drug-environment laboratories and practical training bases with Fujian Police College and other institutions, training hundreds of officers proficient in modern rapid-testing technology. The digital equipment is deployed at public security units across several provinces, cities and counties and has supported multiple cross-regional cases involving the manufacture and sale of counterfeit food and drugs.' },
    ],
  },
  'hydrogen-monitoring-research': {
    description: 'As lead unit of a Xiamen key technology programme, the company works with the CAS Xiamen Institute of Rare Earth Materials and Shanghai Polytechnic University to solve high-precision, fast online monitoring bottlenecks across the hydrogen value chain.',
    location: 'Fujian · Xiamen',
    sections: [
      { heading: 'Background of the key research programme', text: 'Under the national dual-carbon strategy, hydrogen is the most promising secondary clean energy and is entering a phase of rapid growth. However, hydrogen molecules are extremely small, highly penetrating and diffuse very quickly, with a wide flammability range of 4%–75%, so micro-leaks are very likely in hydrogen production, storage vessels, long-distance pipelines and refuelling stations under high pressure. Conventional electrochemical sensors respond slowly, are easily poisoned and have short lifetimes, and cannot meet the spatio-temporal early warning requirements of industrial-grade safety. As lead unit of a Xiamen key technology programme, ZHZ Tech is carrying out research and industrialisation of high spatio-temporal resolution hydrogen monitoring technology.' },
      { heading: 'High-precision research with CAS partners', text: 'The programme draws on the joint laboratory at the CAS Xiamen Institute of Rare Earth Materials and the teaching and research base at Shanghai Polytechnic University, focusing on advanced mass spectrometry (TOF-MS) combined with miniaturised optical sensing. It addresses rapid capture of extremely small leak signals, anti-interference algorithms for complex gas backgrounds and self-calibration of optical sensors in harsh conditions, greatly improving detection limits and shortening response time to milliseconds.' },
      { heading: 'Explosion-proof integration and industrialisation', text: 'The programme follows industrial explosion-proof standards (Ex d IIC T6) in designing the flameproof enclosure, intrinsically safe circuits and online sampling system, developing a highly reliable industrial instrument for installation in refuelling station hazardous areas, hydrogen storage wells and production workshops. A self-developed multi-channel high spatio-temporal resolution acquisition module interlocks with plant DCS control and emergency shut-off systems, laying the groundwork for domestically controlled strategic hydrogen safety equipment.' },
    ],
  },
  'hubei-pesticide-screening': {
    description: 'Together with the Hubei agricultural integrated enforcement corps, the company ran a spring campaign of rapid screening on key agricultural inputs, using Raman technology to identify pesticides quickly, lock onto problem products, improve enforcement efficiency and reduce cost.',
    location: 'Hubei',
    sections: [
      { heading: 'Campaign overview', text: 'The Hubei agricultural administrative integrated enforcement corps and ZHZ Tech carried out a spring rapid screening campaign on key agricultural inputs. Raman technology was used for rapid pesticide identification, taking advantage of rapid testing to lock onto problem products effectively, improving enforcement efficiency and reducing enforcement cost.' },
    ],
  },
  'ningxia-agricultural-enforcement': {
    description: 'Responding to the Ministry of Agriculture and Rural Affairs’ model enforcement requirements, ZHZ Tech provided a complete standardisation programme: mobile investigation and evidence kits, handheld multi-parameter testers and practical training for officers.',
    location: 'Ningxia Hui Autonomous Region',
    sections: [
      { heading: 'National model unit requirements', text: 'Deepening reform of integrated agricultural enforcement and standardising enforcement teams is an important way to improve rural governance. Enforcement teams across Ningxia worked on national model unit creation, focusing on outdated evidence-collection toolkits, limited on-site sampling capability and low digitalisation of enforcement documents.' },
      { heading: 'Standardised mobile equipment and platform support', text: 'ZHZ Tech supplied AGR-E10S agricultural enforcement investigation kits and portable soil residue testing equipment across several Ningxia enforcement teams. The kit integrates sampling and sealing tools, a mobile printing terminal, a body-worn recorder and rapid-test reagents, fully supporting demanding sites such as fields, wasteland and warehouses.' },
      { heading: 'Practical drills and improved front-line capability', text: 'Our technical team travelled to demonstration counties and districts to run immersive training combining equipment use, simulated case scenes and sampling review standards, training more than a hundred front-line staff. This helped several counties and districts pass the Ministry of Agriculture and Rural Affairs’ national model agricultural enforcement unit assessment.' },
    ],
  },
  'huli-public-security-lab': {
    description: 'Using advanced, precise testing equipment and professional laboratory construction capability, the company helped Huli police complete a full upgrade of its food-drug-environment rapid testing laboratory, supporting the investigation of food, drug and environmental crime.',
    location: 'Fujian · Huli, Xiamen',
    sections: [
      { heading: 'Background and objectives', text: 'To strengthen the ability of Huli police to investigate food, drug and environmental cases, and to reinforce that work with rapid testing technology, the company applied advanced, precise testing equipment together with professional laboratory construction capability to completely upgrade the Huli food-drug-environment rapid testing laboratory.' },
      { heading: 'Integrated redevelopment', text: 'Drawing on extensive laboratory construction experience and a stable, mature equipment supply system, the company completed the integrated redevelopment—from overall design style and space planning to equipment renewal—in just one month.' },
      { heading: 'Operation and official visits', text: 'The Huli police forensic technology section was among the first in China to build a food-drug-environment rapid testing laboratory. The laboratory is both an important technical centre for food, drug and environmental case investigation and one of the most complete food rapid-testing laboratories in the country, and it has been awarded the national model forensic science and technology laboratory designation. In December 2019, a Ministry of Public Security inspection group visited the laboratory, and our staff explained the equipment.' },
    ],
    gallery: ['Fig. 2 A corner of the rapid testing laboratory', 'Fig. 3 A corner of the rapid testing laboratory', 'Fig. 4 A public security inspection group visiting the laboratory', 'Fig. 5 Explaining the equipment to visiting officials', 'Fig. 6 Procuratorial officials trying the equipment'],
  },
  'hubei-enforcement-training': {
    description: 'Covering the quality and safety of pesticides, veterinary drugs, seeds and fertiliser, a dedicated counterfeiting-control training programme for Hubei agricultural enforcement teams.',
    location: 'Hubei',
    sections: [
      { heading: 'Training overview', text: 'To ensure agricultural production safety and support efficient farming and higher farmer incomes, Hubei agricultural enforcement departments focused on the quality and safety of agricultural inputs such as pesticides, veterinary drugs, seeds and fertiliser, and our company delivered dedicated training on countering counterfeit and substandard agricultural inputs.' },
    ],
  },
  'hubei-pesticide-crackdown': {
    description: 'Counterfeit agricultural inputs seriously threaten national food security. The company took part in Hubei’s large-scale pesticide counterfeiting conference and trained participants on rapid detection of new concealed components.',
    location: 'Hubei',
    sections: [
      { heading: 'Training overview', text: 'Counterfeit and substandard agricultural inputs seriously threaten national food security. Hubei held a large-scale pesticide counterfeiting training conference, at which our company trained participants on rapid detection technology for new concealed components.' },
    ],
  },
  'zhejiang-enforcement-training': {
    description: 'Zhejiang ran a provincial training programme for integrated agricultural enforcement team leaders, and the company was invited to train participants on the enforcement system.',
    location: 'Zhejiang',
    sections: [
      { heading: 'Training overview', text: 'To deepen reform of the integrated agricultural administrative enforcement system, consolidate enforcement functions and raise enforcement standards, Zhejiang held a provincial training programme for integrated agricultural enforcement team leaders; our company was invited to train participants on the integrated enforcement system.' },
    ],
  },
  'zhejiang-input-supervision': {
    description: 'The use of agricultural inputs is the source of agricultural product quality and safety. The company attended Zhejiang’s input supervision training meeting with new supervision equipment and gave live demonstrations.',
    location: 'Zhejiang',
    sections: [
      { heading: 'Meeting overview', text: 'The use of agricultural inputs is the source of agricultural product quality and safety. Zhejiang held an input supervision training meeting, which our company attended with new-generation input supervision equipment and where we gave live demonstrations.' },
    ],
  },
  'moa-harbin-training': {
    description: 'The Ministry of Agriculture and Rural Affairs’ management academy held an enforcement capability programme in Harbin, and the company was invited to deliver training on the integrated agricultural enforcement system.',
    location: 'Heilongjiang · Harbin',
    sections: [
      { heading: 'Training overview', text: 'To further strengthen the enforcement capability of integrated agricultural enforcement teams and support healthy agricultural and rural economic development, the management academy of the Ministry of Agriculture and Rural Affairs held an enforcement capability programme in Harbin; our company was invited to deliver training on the integrated agricultural enforcement system.' },
    ],
  },
  'moa-guangxi-training': {
    description: 'The Ministry of Agriculture and Rural Affairs led a national counterfeiting-control training programme, and the company was invited to support the Guangxi session.',
    location: 'Guangxi Zhuang Autonomous Region',
    sections: [
      { heading: 'Training overview', text: 'The Ministry of Agriculture and Rural Affairs leads agricultural input counterfeiting control training, steadily strengthening enforcement and holding programmes across the country. Our company was invited to support the Guangxi session.' },
    ],
  },
  'fujian-fishery-training': {
    description: 'The Fujian marine and fishery enforcement corps held a case-study training programme, and the company was commissioned to give systematic training on the complete agricultural enforcement kit.',
    location: 'Fujian',
    sections: [
      { heading: 'Training overview', text: 'The Fujian marine and fishery enforcement corps held a case-study training programme; commissioned by the organisers, our company delivered systematic training on the complete agricultural integrated enforcement kit.' },
    ],
  },
}
