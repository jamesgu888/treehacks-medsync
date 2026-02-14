/**
 * Curated Drug Interaction Database
 * Used as fallback when RxNav API is unavailable
 * Data sourced from FDA, DrugBank, and clinical guidelines
 */

export interface InteractionEntry {
  drugs: [string, string] // lowercase drug names
  severity: 'critical' | 'major' | 'moderate' | 'minor'
  description: string
  mechanism: string
  clinicalEffects: string[]
  management: string
  evidence: 'established' | 'theoretical' | 'case-report'
}

// Common drug interactions - comprehensive list
export const INTERACTION_DATABASE: InteractionEntry[] = [
  // Anticoagulant interactions
  {
    drugs: ['warfarin', 'aspirin'],
    severity: 'major',
    description: 'Concurrent use significantly increases bleeding risk through additive anticoagulant/antiplatelet effects.',
    mechanism: 'Warfarin inhibits vitamin K-dependent clotting factors while aspirin inhibits platelet aggregation via COX-1 inhibition. Combined effect dramatically increases bleeding risk.',
    clinicalEffects: ['Increased INR', 'GI hemorrhage', 'Intracranial bleeding', 'Prolonged bleeding time', 'Ecchymosis'],
    management: 'Avoid combination if possible. If clinically necessary, use lowest effective aspirin dose (81mg), monitor INR frequently, and educate patient on bleeding signs.',
    evidence: 'established'
  },
  {
    drugs: ['warfarin', 'ibuprofen'],
    severity: 'major',
    description: 'NSAIDs increase bleeding risk and may enhance warfarin anticoagulation.',
    mechanism: 'NSAIDs inhibit platelet function and may displace warfarin from protein binding sites. Additionally cause GI mucosal damage.',
    clinicalEffects: ['Elevated INR', 'GI bleeding', 'Easy bruising', 'Prolonged bleeding'],
    management: 'Avoid combination. Use acetaminophen for pain if possible. If NSAID required, use lowest dose for shortest duration and monitor INR closely.',
    evidence: 'established'
  },
  {
    drugs: ['warfarin', 'naproxen'],
    severity: 'major',
    description: 'NSAIDs increase bleeding risk with warfarin.',
    mechanism: 'Dual mechanism: platelet inhibition and potential warfarin displacement from albumin.',
    clinicalEffects: ['Increased INR', 'GI hemorrhage', 'Bleeding complications'],
    management: 'Avoid if possible. Monitor INR closely if combination unavoidable.',
    evidence: 'established'
  },
  
  // Serotonin syndrome risks
  {
    drugs: ['sertraline', 'tramadol'],
    severity: 'major',
    description: 'Combined serotonergic effects significantly increase risk of serotonin syndrome.',
    mechanism: 'Sertraline inhibits serotonin reuptake. Tramadol also inhibits serotonin reuptake and may increase serotonin release. Combined effect can cause serotonin toxicity.',
    clinicalEffects: ['Serotonin syndrome', 'Hyperthermia', 'Seizures', 'Muscle rigidity', 'Autonomic instability', 'Mental status changes'],
    management: 'Avoid combination. If used together, start with lowest doses, monitor closely for serotonin syndrome symptoms, and educate patient on warning signs.',
    evidence: 'established'
  },
  {
    drugs: ['fluoxetine', 'tramadol'],
    severity: 'major',
    description: 'High risk of serotonin syndrome with this combination.',
    mechanism: 'Both drugs increase serotonergic activity. Fluoxetine also inhibits CYP2D6, reducing tramadol metabolism to active metabolite.',
    clinicalEffects: ['Serotonin syndrome', 'Seizures', 'Reduced analgesic effect'],
    management: 'Avoid combination. Use alternative analgesic without serotonergic activity.',
    evidence: 'established'
  },
  {
    drugs: ['paroxetine', 'tramadol'],
    severity: 'major',
    description: 'Serotonin syndrome risk and reduced tramadol efficacy.',
    mechanism: 'Additive serotonergic effects plus CYP2D6 inhibition by paroxetine.',
    clinicalEffects: ['Serotonin syndrome', 'Decreased pain control'],
    management: 'Avoid if possible. Consider alternative analgesic.',
    evidence: 'established'
  },
  {
    drugs: ['citalopram', 'tramadol'],
    severity: 'major',
    description: 'Serotonin syndrome risk with combined use.',
    mechanism: 'Additive serotonin reuptake inhibition.',
    clinicalEffects: ['Serotonin syndrome', 'Seizures', 'Hyperthermia'],
    management: 'Use alternative analgesic if possible. Monitor closely if combination required.',
    evidence: 'established'
  },
  {
    drugs: ['escitalopram', 'tramadol'],
    severity: 'major',
    description: 'Increased serotonin syndrome risk.',
    mechanism: 'Both increase serotonergic neurotransmission.',
    clinicalEffects: ['Serotonin syndrome', 'Seizures'],
    management: 'Avoid combination. Use alternative pain management.',
    evidence: 'established'
  },

  // RAAS dual blockade
  {
    drugs: ['lisinopril', 'losartan'],
    severity: 'major',
    description: 'Dual RAAS blockade increases risk of hypotension, hyperkalemia, and renal dysfunction.',
    mechanism: 'ACE inhibitor + ARB blocks renin-angiotensin system at two points, causing excessive blood pressure reduction and electrolyte disturbances.',
    clinicalEffects: ['Severe hypotension', 'Hyperkalemia', 'Acute kidney injury', 'Syncope'],
    management: 'Generally avoid dual RAAS blockade. If used, monitor blood pressure, potassium, and renal function closely.',
    evidence: 'established'
  },
  {
    drugs: ['enalapril', 'valsartan'],
    severity: 'major',
    description: 'Dual RAAS blockade - significant hypotension and renal risk.',
    mechanism: 'Combined ACE inhibitor and ARB therapy.',
    clinicalEffects: ['Hypotension', 'Hyperkalemia', 'Renal impairment'],
    management: 'Avoid combination except in specific heart failure protocols with close monitoring.',
    evidence: 'established'
  },
  {
    drugs: ['lisinopril', 'spironolactone'],
    severity: 'major',
    description: 'Increased hyperkalemia risk with ACE inhibitor and potassium-sparing diuretic.',
    mechanism: 'ACE inhibitors reduce aldosterone, decreasing potassium excretion. Spironolactone blocks aldosterone receptors.',
    clinicalEffects: ['Severe hyperkalemia', 'Cardiac arrhythmias', 'Muscle weakness'],
    management: 'Monitor potassium closely. Use lowest effective doses. Check potassium within 1 week of initiation.',
    evidence: 'established'
  },

  // Beta blocker interactions
  {
    drugs: ['metoprolol', 'carvedilol'],
    severity: 'moderate',
    description: 'Dual beta-blockade can cause excessive bradycardia and hypotension.',
    mechanism: 'Additive beta-adrenergic receptor blockade.',
    clinicalEffects: ['Severe bradycardia', 'Heart block', 'Hypotension', 'Heart failure exacerbation'],
    management: 'Avoid dual beta-blocker therapy. Review indication and consolidate to single agent.',
    evidence: 'established'
  },
  {
    drugs: ['metoprolol', 'verapamil'],
    severity: 'major',
    description: 'Combined negative chronotropic and inotropic effects.',
    mechanism: 'Both drugs slow cardiac conduction. Verapamil also inhibits CYP2D6, increasing metoprolol levels.',
    clinicalEffects: ['Severe bradycardia', 'AV block', 'Heart failure', 'Hypotension'],
    management: 'Avoid combination if possible. If needed, use with extreme caution and close monitoring.',
    evidence: 'established'
  },
  {
    drugs: ['metoprolol', 'diltiazem'],
    severity: 'major',
    description: 'Risk of bradycardia and heart block with combined use.',
    mechanism: 'Additive effects on AV nodal conduction.',
    clinicalEffects: ['Bradycardia', 'AV block', 'Hypotension'],
    management: 'Use with caution. Monitor heart rate and rhythm closely.',
    evidence: 'established'
  },

  // CYP450 interactions
  {
    drugs: ['clopidogrel', 'omeprazole'],
    severity: 'moderate',
    description: 'Omeprazole may reduce clopidogrel antiplatelet effect.',
    mechanism: 'Omeprazole inhibits CYP2C19, which is needed to convert clopidogrel to its active metabolite.',
    clinicalEffects: ['Reduced antiplatelet effect', 'Increased cardiovascular events', 'Stent thrombosis risk'],
    management: 'Consider alternative PPI (pantoprazole) or H2 blocker if acid suppression needed.',
    evidence: 'established'
  },
  {
    drugs: ['clopidogrel', 'esomeprazole'],
    severity: 'moderate',
    description: 'CYP2C19 inhibition may reduce clopidogrel activation.',
    mechanism: 'Esomeprazole inhibits CYP2C19, decreasing clopidogrel conversion to active form.',
    clinicalEffects: ['Reduced antiplatelet efficacy'],
    management: 'Use pantoprazole if PPI needed, or switch to H2 blocker.',
    evidence: 'established'
  },

  // Statin interactions
  {
    drugs: ['simvastatin', 'amiodarone'],
    severity: 'major',
    description: 'Increased risk of myopathy and rhabdomyolysis.',
    mechanism: 'Amiodarone inhibits CYP3A4 and P-glycoprotein, increasing simvastatin levels.',
    clinicalEffects: ['Myopathy', 'Rhabdomyolysis', 'Muscle pain', 'Elevated CK'],
    management: 'Limit simvastatin to 10mg daily with amiodarone. Consider alternative statin.',
    evidence: 'established'
  },
  {
    drugs: ['atorvastatin', 'clarithromycin'],
    severity: 'major',
    description: 'CYP3A4 inhibition increases statin levels and myopathy risk.',
    mechanism: 'Clarithromycin strongly inhibits CYP3A4, dramatically increasing atorvastatin exposure.',
    clinicalEffects: ['Myopathy', 'Rhabdomyolysis'],
    management: 'Hold statin during clarithromycin course or use azithromycin instead.',
    evidence: 'established'
  },
  {
    drugs: ['warfarin', 'atorvastatin'],
    severity: 'moderate',
    description: 'Statins may enhance warfarin anticoagulation.',
    mechanism: 'Atorvastatin may inhibit warfarin metabolism.',
    clinicalEffects: ['Elevated INR', 'Increased bleeding risk'],
    management: 'Monitor INR when starting or adjusting statin. May need warfarin dose reduction.',
    evidence: 'established'
  },

  // Metformin interactions
  {
    drugs: ['metformin', 'contrast'],
    severity: 'critical',
    description: 'Risk of contrast-induced nephropathy and lactic acidosis.',
    mechanism: 'Iodinated contrast can cause acute kidney injury, impairing metformin elimination and causing lactate accumulation.',
    clinicalEffects: ['Lactic acidosis', 'Acute kidney injury'],
    management: 'Hold metformin 48h before contrast and restart only after renal function confirmed stable.',
    evidence: 'established'
  },
  {
    drugs: ['metformin', 'alcohol'],
    severity: 'major',
    description: 'Alcohol increases lactic acidosis risk with metformin.',
    mechanism: 'Alcohol inhibits hepatic gluconeogenesis and lactate metabolism.',
    clinicalEffects: ['Lactic acidosis', 'Hypoglycemia'],
    management: 'Avoid excessive alcohol intake. Educate patient on moderation.',
    evidence: 'established'
  },

  // Digoxin interactions
  {
    drugs: ['digoxin', 'amiodarone'],
    severity: 'major',
    description: 'Amiodarone significantly increases digoxin levels.',
    mechanism: 'Amiodarone inhibits P-glycoprotein and reduces renal digoxin clearance.',
    clinicalEffects: ['Digoxin toxicity', 'Bradycardia', 'Nausea', 'Visual changes', 'Arrhythmias'],
    management: 'Reduce digoxin dose by 50% when starting amiodarone. Monitor levels and symptoms.',
    evidence: 'established'
  },
  {
    drugs: ['digoxin', 'verapamil'],
    severity: 'major',
    description: 'Verapamil increases digoxin levels and adds bradycardic effects.',
    mechanism: 'Verapamil inhibits P-glycoprotein and has additive effects on AV conduction.',
    clinicalEffects: ['Digoxin toxicity', 'Severe bradycardia', 'Heart block'],
    management: 'Reduce digoxin dose by 33-50%. Monitor heart rate and digoxin levels.',
    evidence: 'established'
  },

  // Opioid interactions
  {
    drugs: ['oxycodone', 'benzodiazepine'],
    severity: 'critical',
    description: 'Concurrent opioid and benzodiazepine use significantly increases overdose risk.',
    mechanism: 'Additive CNS and respiratory depression.',
    clinicalEffects: ['Respiratory depression', 'Sedation', 'Coma', 'Death'],
    management: 'Avoid combination if possible. If necessary, use lowest doses for shortest duration with close monitoring.',
    evidence: 'established'
  },
  {
    drugs: ['morphine', 'lorazepam'],
    severity: 'critical',
    description: 'High risk of fatal respiratory depression.',
    mechanism: 'Both cause CNS depression with additive respiratory effects.',
    clinicalEffects: ['Respiratory arrest', 'Profound sedation', 'Death'],
    management: 'FDA Black Box Warning: Avoid concomitant use. If required, prescribe lowest doses.',
    evidence: 'established'
  },
  {
    drugs: ['hydrocodone', 'alprazolam'],
    severity: 'critical',
    description: 'Life-threatening respiratory depression risk.',
    mechanism: 'Additive CNS depression.',
    clinicalEffects: ['Respiratory depression', 'Overdose', 'Death'],
    management: 'Avoid combination. FDA requires black box warning on both medications.',
    evidence: 'established'
  },

  // Fluoroquinolone interactions
  {
    drugs: ['ciprofloxacin', 'tizanidine'],
    severity: 'critical',
    description: 'Ciprofloxacin drastically increases tizanidine levels causing severe hypotension.',
    mechanism: 'Ciprofloxacin strongly inhibits CYP1A2, which metabolizes tizanidine.',
    clinicalEffects: ['Severe hypotension', 'Profound sedation', 'Bradycardia'],
    management: 'CONTRAINDICATED. Do not use together. Use alternative antibiotic or muscle relaxant.',
    evidence: 'established'
  },
  {
    drugs: ['levofloxacin', 'antacid'],
    severity: 'moderate',
    description: 'Antacids reduce fluoroquinolone absorption.',
    mechanism: 'Divalent and trivalent cations form chelates with fluoroquinolones.',
    clinicalEffects: ['Treatment failure', 'Reduced antibiotic efficacy'],
    management: 'Separate doses by at least 2 hours. Take fluoroquinolone 2h before or 6h after antacids.',
    evidence: 'established'
  },

  // Thyroid interactions
  {
    drugs: ['levothyroxine', 'calcium'],
    severity: 'moderate',
    description: 'Calcium reduces levothyroxine absorption.',
    mechanism: 'Calcium forms insoluble complexes with levothyroxine in the GI tract.',
    clinicalEffects: ['Hypothyroidism', 'Elevated TSH', 'Treatment failure'],
    management: 'Separate doses by at least 4 hours. Take levothyroxine on empty stomach.',
    evidence: 'established'
  },
  {
    drugs: ['levothyroxine', 'iron'],
    severity: 'moderate',
    description: 'Iron significantly reduces levothyroxine absorption.',
    mechanism: 'Iron forms insoluble complexes with levothyroxine.',
    clinicalEffects: ['Hypothyroidism symptoms', 'Elevated TSH'],
    management: 'Separate doses by at least 4 hours.',
    evidence: 'established'
  },

  // Antidepressant interactions  
  {
    drugs: ['sertraline', 'maoi'],
    severity: 'critical',
    description: 'CONTRAINDICATED - severe serotonin syndrome risk.',
    mechanism: 'MAOIs prevent serotonin breakdown while SSRIs prevent reuptake, causing massive serotonin accumulation.',
    clinicalEffects: ['Life-threatening serotonin syndrome', 'Hyperthermia', 'Seizures', 'Death'],
    management: 'NEVER combine. Wait 14 days after stopping MAOI before starting SSRI, and 14 days after stopping SSRI before starting MAOI.',
    evidence: 'established'
  },

  // Lithium interactions
  {
    drugs: ['lithium', 'lisinopril'],
    severity: 'major',
    description: 'ACE inhibitors reduce lithium clearance, causing toxicity.',
    mechanism: 'ACE inhibitors decrease renal lithium excretion.',
    clinicalEffects: ['Lithium toxicity', 'Tremor', 'Ataxia', 'Confusion', 'Seizures'],
    management: 'Monitor lithium levels closely. May need dose reduction. Check levels within 1 week of starting ACE inhibitor.',
    evidence: 'established'
  },
  {
    drugs: ['lithium', 'ibuprofen'],
    severity: 'major',
    description: 'NSAIDs significantly increase lithium levels.',
    mechanism: 'NSAIDs reduce renal prostaglandin synthesis, decreasing lithium clearance.',
    clinicalEffects: ['Lithium toxicity', 'Neurological symptoms'],
    management: 'Avoid if possible. If needed, monitor lithium levels closely and reduce dose as needed.',
    evidence: 'established'
  },
  {
    drugs: ['lithium', 'hydrochlorothiazide'],
    severity: 'major',
    description: 'Thiazide diuretics increase lithium reabsorption.',
    mechanism: 'Thiazides cause sodium depletion, leading to increased lithium reabsorption in proximal tubule.',
    clinicalEffects: ['Lithium toxicity'],
    management: 'Monitor lithium levels. May need 25-40% dose reduction.',
    evidence: 'established'
  },

  // Potassium-related
  {
    drugs: ['potassium', 'spironolactone'],
    severity: 'major',
    description: 'High risk of severe hyperkalemia.',
    mechanism: 'Potassium supplements plus potassium-sparing diuretic causes potassium accumulation.',
    clinicalEffects: ['Severe hyperkalemia', 'Cardiac arrhythmias', 'Cardiac arrest'],
    management: 'Avoid combination unless potassium monitoring is rigorous. Check levels frequently.',
    evidence: 'established'
  },

  // Antipsychotic interactions
  {
    drugs: ['haloperidol', 'metoclopramide'],
    severity: 'major',
    description: 'Additive dopamine blockade increases extrapyramidal symptoms.',
    mechanism: 'Both drugs block dopamine receptors.',
    clinicalEffects: ['Severe dystonia', 'Akathisia', 'Parkinsonism', 'Tardive dyskinesia'],
    management: 'Avoid combination. Use alternative antiemetic.',
    evidence: 'established'
  },
  {
    drugs: ['quetiapine', 'ketoconazole'],
    severity: 'major',
    description: 'CYP3A4 inhibition increases quetiapine levels.',
    mechanism: 'Ketoconazole inhibits CYP3A4, which metabolizes quetiapine.',
    clinicalEffects: ['Excessive sedation', 'Hypotension', 'QT prolongation'],
    management: 'Reduce quetiapine dose to 1/6 of original. Monitor closely.',
    evidence: 'established'
  },

  // Warfarin + SSRI
  {
    drugs: ['warfarin', 'sertraline'],
    severity: 'major',
    description: 'SSRIs increase bleeding risk when combined with warfarin. Sertraline also inhibits CYP2C9, potentially increasing warfarin plasma levels.',
    mechanism: 'Sertraline inhibits serotonin reuptake in platelets, impairing aggregation. It also inhibits CYP2C9, a major warfarin metabolic pathway.',
    clinicalEffects: ['Elevated INR', 'GI bleeding', 'Ecchymosis', 'Prolonged bleeding time'],
    management: 'Monitor INR closely when starting, stopping, or changing sertraline dose. Consider INR check within 1-2 weeks of any change.',
    evidence: 'established'
  },

  // Warfarin + Tramadol
  {
    drugs: ['warfarin', 'tramadol'],
    severity: 'moderate',
    description: 'Tramadol may enhance the anticoagulant effect of warfarin, increasing INR and bleeding risk.',
    mechanism: 'Tramadol may inhibit warfarin metabolism. Clinical reports of elevated INR have been documented.',
    clinicalEffects: ['Elevated INR', 'Increased bleeding risk'],
    management: 'Monitor INR when initiating or discontinuing tramadol. Adjust warfarin dose as needed.',
    evidence: 'established'
  },

  // Warfarin + Metoprolol
  {
    drugs: ['warfarin', 'metoprolol'],
    severity: 'minor',
    description: 'Metoprolol may slightly increase warfarin plasma concentrations. Usually clinically insignificant.',
    mechanism: 'Both drugs are metabolized by CYP2D6 and CYP2C9 pathways. Minor competitive inhibition possible.',
    clinicalEffects: ['Mildly elevated INR'],
    management: 'Monitor INR during initiation. Usually no dose adjustment needed.',
    evidence: 'established'
  },

  // ACE inhibitor + Loop diuretic
  {
    drugs: ['lisinopril', 'furosemide'],
    severity: 'moderate',
    description: 'First-dose hypotension risk when combining ACE inhibitor with diuretic therapy. Furosemide-induced volume depletion potentiates the hypotensive effect.',
    mechanism: 'Diuretic-induced volume depletion activates RAAS. ACE inhibitor blocks compensatory angiotensin II, causing marked BP drop.',
    clinicalEffects: ['First-dose hypotension', 'Dizziness', 'Syncope', 'Acute kidney injury'],
    management: 'Consider holding or reducing diuretic for 2-3 days before starting ACE inhibitor, or start with low ACE inhibitor dose. Monitor BP closely.',
    evidence: 'established'
  },

  // ACE inhibitor + Metformin
  {
    drugs: ['lisinopril', 'metformin'],
    severity: 'moderate',
    description: 'ACE inhibitors may enhance the hypoglycemic effect of metformin, particularly in patients with renal impairment.',
    mechanism: 'ACE inhibitors may improve insulin sensitivity and enhance glucose disposal. In renal impairment, metformin clearance is reduced.',
    clinicalEffects: ['Hypoglycemia', 'Blood glucose variability'],
    management: 'Monitor blood glucose more frequently when starting or adjusting ACE inhibitor dose.',
    evidence: 'established'
  },

  // ACE inhibitor + Aspirin
  {
    drugs: ['lisinopril', 'aspirin'],
    severity: 'moderate',
    description: 'Aspirin may reduce the antihypertensive and cardioprotective effects of ACE inhibitors.',
    mechanism: 'Aspirin inhibits prostaglandin synthesis. ACE inhibitors partially exert effects through prostaglandin production, which aspirin antagonizes.',
    clinicalEffects: ['Reduced antihypertensive effect', 'Possible reduced cardioprotection'],
    management: 'Low-dose aspirin (81mg) has less effect. Monitor blood pressure. The combination is commonly used when benefits outweigh risks.',
    evidence: 'established'
  },

  // Beta-blocker + Loop diuretic
  {
    drugs: ['metoprolol', 'furosemide'],
    severity: 'moderate',
    description: 'Additive hypotensive effects. Both drugs lower blood pressure through different mechanisms.',
    mechanism: 'Metoprolol reduces cardiac output and renin release. Furosemide reduces blood volume. Combined effects may excessively lower BP.',
    clinicalEffects: ['Hypotension', 'Dizziness', 'Orthostatic hypotension'],
    management: 'Monitor blood pressure. Titrate doses carefully. Often an intentional therapeutic combination.',
    evidence: 'established'
  },

  // Beta-blocker + ACE inhibitor
  {
    drugs: ['metoprolol', 'lisinopril'],
    severity: 'moderate',
    description: 'Additive blood pressure lowering. May also have additive effects on heart rate and cardiac conduction.',
    mechanism: 'Beta-blockade and ACE inhibition reduce blood pressure through complementary mechanisms.',
    clinicalEffects: ['Hypotension', 'Bradycardia'],
    management: 'This is often an intentional therapeutic combination. Monitor blood pressure and heart rate.',
    evidence: 'established'
  },

  // Beta-blocker + Metformin
  {
    drugs: ['metoprolol', 'metformin'],
    severity: 'moderate',
    description: 'Beta-blockers may mask hypoglycemic symptoms (tachycardia, tremor) and may impair glucose tolerance.',
    mechanism: 'Beta-blockade prevents sympathetic response to hypoglycemia. Metoprolol (beta-1 selective) has less effect than non-selective agents.',
    clinicalEffects: ['Masked hypoglycemia symptoms', 'Impaired glucose tolerance'],
    management: 'Educate patient that sweating remains a reliable hypoglycemia sign. Monitor blood glucose.',
    evidence: 'established'
  },

  // Beta-blocker + Tramadol
  {
    drugs: ['metoprolol', 'tramadol'],
    severity: 'moderate',
    description: 'Metoprolol may alter tramadol metabolism via CYP2D6 interaction, potentially reducing analgesic efficacy.',
    mechanism: 'Both are CYP2D6 substrates. Metoprolol may compete for CYP2D6, reducing tramadol conversion to active metabolite M1.',
    clinicalEffects: ['Reduced pain control', 'Altered drug levels'],
    management: 'Monitor pain control. Consider alternative analgesic if inadequate response.',
    evidence: 'established'
  },

  // Aspirin + Furosemide
  {
    drugs: ['aspirin', 'furosemide'],
    severity: 'moderate',
    description: 'Aspirin can reduce the diuretic and antihypertensive effects of furosemide and may increase nephrotoxicity risk.',
    mechanism: 'Aspirin inhibits renal prostaglandin synthesis, important for furosemide diuretic action and renal blood flow maintenance.',
    clinicalEffects: ['Reduced diuretic response', 'Fluid retention', 'Worsened renal function'],
    management: 'Monitor diuretic response and renal function. Low-dose aspirin (81mg) has less effect.',
    evidence: 'established'
  },

  // Aspirin + Sertraline
  {
    drugs: ['aspirin', 'sertraline'],
    severity: 'moderate',
    description: 'Both drugs impair hemostasis through different mechanisms, increasing GI bleeding and hemorrhagic event risk.',
    mechanism: 'Aspirin irreversibly inhibits COX-1 in platelets. Sertraline depletes platelet serotonin stores, impairing aggregation.',
    clinicalEffects: ['GI bleeding', 'Easy bruising', 'Prolonged bleeding'],
    management: 'Consider gastroprotective therapy (PPI). Monitor for signs of bleeding. Use lowest effective doses.',
    evidence: 'established'
  },

  // Metformin + Furosemide
  {
    drugs: ['metformin', 'furosemide'],
    severity: 'moderate',
    description: 'Furosemide can increase blood glucose, counteracting metformin. Loop diuretics may also worsen renal function, affecting metformin clearance.',
    mechanism: 'Furosemide impairs glucose tolerance through potassium depletion and direct effects. Volume depletion reduces renal function.',
    clinicalEffects: ['Hyperglycemia', 'Worsened renal function', 'Risk of lactic acidosis with renal impairment'],
    management: 'Monitor blood glucose and renal function. Adjust metformin dose if eGFR declines.',
    evidence: 'established'
  },

  // Sertraline + Metoprolol (CYP2D6)
  {
    drugs: ['sertraline', 'metoprolol'],
    severity: 'moderate',
    description: 'Sertraline inhibits CYP2D6, potentially increasing metoprolol plasma levels and enhancing beta-blockade.',
    mechanism: 'Sertraline is a moderate CYP2D6 inhibitor. Metoprolol is extensively metabolized by CYP2D6.',
    clinicalEffects: ['Bradycardia', 'Hypotension', 'Fatigue', 'Dizziness'],
    management: 'Monitor heart rate and blood pressure. May need to reduce metoprolol dose.',
    evidence: 'established'
  },

  // Sertraline + Furosemide (hyponatremia)
  {
    drugs: ['sertraline', 'furosemide'],
    severity: 'moderate',
    description: 'Both drugs can lower serum sodium. SSRIs can cause SIADH; furosemide causes natriuresis. Risk is highest in elderly.',
    mechanism: 'Sertraline may stimulate ADH release causing dilutional hyponatremia. Furosemide causes sodium excretion.',
    clinicalEffects: ['Hyponatremia', 'Confusion', 'Weakness', 'Seizures'],
    management: 'Monitor serum sodium, especially in elderly patients. Watch for confusion, weakness, dizziness.',
    evidence: 'established'
  },

  // Sertraline + Aspirin (covered above as aspirin+sertraline, but adding sertraline+warfarin equivalent note)

  // Tramadol + Metformin
  {
    drugs: ['tramadol', 'metformin'],
    severity: 'minor',
    description: 'Tramadol may enhance hypoglycemic effects. Cases of tramadol-associated hypoglycemia have been reported.',
    mechanism: 'Tramadol may have direct hypoglycemic effects through serotonergic mechanisms affecting glucose homeostasis.',
    clinicalEffects: ['Hypoglycemia'],
    management: 'Monitor blood glucose, especially when initiating tramadol therapy.',
    evidence: 'case-report'
  },

  // Warfarin + Furosemide
  {
    drugs: ['warfarin', 'furosemide'],
    severity: 'minor',
    description: 'Furosemide may transiently displace warfarin from albumin binding sites, temporarily increasing free warfarin levels.',
    mechanism: 'Protein binding displacement. Both drugs are highly protein-bound.',
    clinicalEffects: ['Transiently elevated INR'],
    management: 'Monitor INR. Effect is usually transient and self-correcting.',
    evidence: 'established'
  },

  // Warfarin + Metformin
  {
    drugs: ['warfarin', 'metformin'],
    severity: 'minor',
    description: 'Metformin may have minor effects on warfarin anticoagulation. Clinical significance is generally low.',
    mechanism: 'Possible minor effect on warfarin protein binding or metabolism.',
    clinicalEffects: ['Mildly altered INR'],
    management: 'Routine INR monitoring. No specific dose adjustment typically required.',
    evidence: 'theoretical'
  },

  // Warfarin + Lisinopril
  {
    drugs: ['warfarin', 'lisinopril'],
    severity: 'minor',
    description: 'ACE inhibitors may have a minimal effect on warfarin metabolism. Rarely clinically significant.',
    mechanism: 'Possible minor pharmacokinetic interaction. Low clinical significance.',
    clinicalEffects: ['Slightly altered INR'],
    management: 'Standard INR monitoring.',
    evidence: 'theoretical'
  },

  // Aspirin + Metformin
  {
    drugs: ['aspirin', 'metformin'],
    severity: 'minor',
    description: 'High-dose aspirin may enhance metformin hypoglycemic effect. Low-dose aspirin (81mg) has minimal clinical significance.',
    mechanism: 'Salicylates at high doses can increase insulin secretion and sensitivity.',
    clinicalEffects: ['Mild hypoglycemia at high aspirin doses'],
    management: 'Low-dose aspirin: no adjustment. High-dose: monitor blood glucose.',
    evidence: 'established'
  },

  // Aspirin + Tramadol
  {
    drugs: ['aspirin', 'tramadol'],
    severity: 'minor',
    description: 'Minor additive effect on bleeding risk. Both drugs can affect hemostasis.',
    mechanism: 'Aspirin inhibits platelets. Tramadol has weak serotonin reuptake inhibition which may mildly impair platelet function.',
    clinicalEffects: ['Minor increased bleeding risk'],
    management: 'Generally safe. Monitor for unusual bleeding.',
    evidence: 'theoretical'
  },
]

/**
 * Normalize drug name for matching
 */
function normalizeDrugName(name: string): string {
  return name.toLowerCase()
    .replace(/\s+/g, '')
    .replace(/-/g, '')
    .replace(/\d+mg|\d+mcg|\d+g/gi, '')
    .trim()
}

/**
 * Find interactions between a list of drugs using local database
 */
export function findLocalInteractions(drugNames: string[]): InteractionEntry[] {
  const normalizedNames = drugNames.map(normalizeDrugName)
  const interactions: InteractionEntry[] = []
  
  // Check each pair of drugs
  for (let i = 0; i < normalizedNames.length; i++) {
    for (let j = i + 1; j < normalizedNames.length; j++) {
      const drug1 = normalizedNames[i]
      const drug2 = normalizedNames[j]
      
      // Check database for this pair
      for (const entry of INTERACTION_DATABASE) {
        const [dbDrug1, dbDrug2] = entry.drugs
        
        // Check if drugs match (in either order)
        const match1 = drug1.includes(dbDrug1) || dbDrug1.includes(drug1)
        const match2 = drug2.includes(dbDrug2) || dbDrug2.includes(drug2)
        const reverseMatch1 = drug1.includes(dbDrug2) || dbDrug2.includes(drug1)
        const reverseMatch2 = drug2.includes(dbDrug1) || dbDrug1.includes(drug2)
        
        if ((match1 && match2) || (reverseMatch1 && reverseMatch2)) {
          // Avoid duplicates
          const exists = interactions.some(i => 
            (i.drugs[0] === entry.drugs[0] && i.drugs[1] === entry.drugs[1]) ||
            (i.drugs[0] === entry.drugs[1] && i.drugs[1] === entry.drugs[0])
          )
          if (!exists) {
            interactions.push(entry)
          }
        }
      }
    }
  }
  
  // Sort by severity
  const severityOrder = { critical: 0, major: 1, moderate: 2, minor: 3 }
  interactions.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
  
  return interactions
}

/**
 * Get all drug names from the database (for autocomplete)
 */
export function getAllKnownDrugs(): string[] {
  const drugs = new Set<string>()
  for (const entry of INTERACTION_DATABASE) {
    drugs.add(entry.drugs[0])
    drugs.add(entry.drugs[1])
  }
  return Array.from(drugs).sort()
}
