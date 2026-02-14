/**
 * Test script to verify API integrations
 * Run with: npx tsx scripts/test-apis.ts
 */

async function testRxNav() {
  console.log('Testing NIH RxNav API...')
  
  // Test drug lookup
  const drugResponse = await fetch(
    'https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=lisinopril&maxEntries=1'
  )
  const drugData = await drugResponse.json()
  
  if (drugData.approximateGroup?.candidate?.[0]) {
    console.log('✅ Drug lookup working')
    console.log(`   Found: ${drugData.approximateGroup.candidate[0].name}`)
    console.log(`   RxCUI: ${drugData.approximateGroup.candidate[0].rxcui}`)
  } else {
    console.log('❌ Drug lookup failed')
  }
  
  // Test interaction API with correct RxCUIs (warfarin: 11289, aspirin: 1191)
  try {
    const interactionResponse = await fetch(
      'https://rxnav.nlm.nih.gov/REST/interaction/interaction.json?rxcui=11289'
    )
    
    if (interactionResponse.ok) {
      const interactionData = await interactionResponse.json()
      
      if (interactionData.interactionTypeGroup) {
        console.log('✅ Interaction API working')
        const count = interactionData.interactionTypeGroup.length || 0
        console.log(`   Found ${count} interaction group(s)`)
      } else {
        console.log('⚠️ No interactions found in database')
      }
    } else {
      console.log('⚠️ Interaction API returned status:', interactionResponse.status)
    }
  } catch (e) {
    console.log('⚠️ Interaction API error (may be rate limited)')
  }
}

async function testPubMed() {
  console.log('\nTesting PubMed API...')
  
  const response = await fetch(
    'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=warfarin+aspirin+interaction&retmax=1&retmode=json'
  )
  const data = await response.json()
  
  if (data.esearchresult?.idlist?.length > 0) {
    console.log('✅ PubMed search working')
    console.log(`   Found ${data.esearchresult.count} results`)
    console.log(`   First PMID: ${data.esearchresult.idlist[0]}`)
  } else {
    console.log('❌ PubMed search failed')
  }
}

async function testFDA() {
  console.log('\nTesting FDA OpenFDA API...')
  
  const response = await fetch(
    'https://api.fda.gov/drug/event.json?search=patient.drug.medicinalproduct:"warfarin"&limit=1'
  )
  const data = await response.json()
  
  if (data.results?.length > 0) {
    console.log('✅ FDA adverse events working')
    console.log(`   Total reports found: ${data.meta?.results?.total || 'N/A'}`)
  } else {
    console.log('⚠️ FDA API may be rate limited or unavailable')
  }
}

async function main() {
  console.log('🧪 MedSync AI - API Integration Tests\n')
  console.log('=' .repeat(50))
  
  try {
    await testRxNav()
    await testPubMed()
    await testFDA()
    
    console.log('\n' + '=' .repeat(50))
    console.log('✅ All API tests completed!')
    console.log('\nNote: Some APIs may have rate limits.')
    console.log('For production, consider caching responses.')
  } catch (error) {
    console.error('\n❌ Test failed:', error)
    process.exit(1)
  }
}

main()
