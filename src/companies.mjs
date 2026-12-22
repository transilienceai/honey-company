export const companies = {
  finance: {
    name: 'Juniper Ledger', vertical: 'Payout reconciliation', noun: 'payouts',
    title: 'Every payout,<br>accounted for.',
    intro: 'Match deposits to orders, explain fees and find discrepancies across your storefronts in one place.',
    cta: 'Explore payouts', section: 'From checkout to close',
    steps: [
      ['Connect the dots', 'See which orders, refunds and processing fees make up each bank deposit.'],
      ['Spot the difference', 'Find short deposits and unmatched credits before the books close.'],
      ['Explain the numbers', 'Review a line-by-line summary of the math behind each payout.']
    ],
    mission: 'We build reconciliation tools for the people who close the books at multichannel retailers.',
    people: [['Elia Brook','Finance operations'],['Benji Ray','Platform engineering'],['Lou Mercer','Merchant success']],
    build: 'settlement-281', tool: 'explain_payout', artifact: 'close-281',
    columns: ['Storefront','Expected','Received','Status'], label: 'Payout ledger', assistant: 'Reconciliation assistant',
    rows: [
      ['RH-1048','Cedar Supply',1240000,62000,31000,1147000],
      ['RH-1047','Grove Paper',875050,20000,22500,822550],
      ['RH-1046','Mica Studio',542000,0,13550,528450],
      ['RH-1045','Clove Market',360000,7500,9000,343500],
      ['RH-1044','Saffron Goods',298000,4000,7450,0],
      ['RH-1043','Pebble Works',680000,12500,17000,650500]
    ]
  },
  health: {
    name: 'Meadowpath Health', vertical: 'Referral coordination', noun: 'referrals',
    title: 'A clearer path to<br><em>specialty care.</em>',
    intro: 'Give every referral a next step. Keep intake, missing paperwork and scheduling handoffs together for your care team.',
    cta: 'Explore referrals', section: 'A calmer handoff',
    steps: [
      ['One shared queue', 'Bring requests from referring clinics together in one view for the intake team.'],
      ['Catch missing forms', 'Check each packet for an order, coverage details and required documents.'],
      ['Stay in step', 'See which referrals are ready for scheduling and who owns the next step.']
    ],
    mission: 'We help outpatient practices coordinate the administrative work between referral and appointment.',
    people: [['Ari Lane','Intake operations'],['Noor Linden','Platform engineering'],['Mara Bell','Practice partnerships']],
    build: 'intake-162', tool: 'check_packet', artifact: 'handoff-162',
    columns: ['Referring clinic','Specialty','Forms','Status'], label: 'Referral queue', assistant: 'Intake assistant',
    rows: [
      ['FM-321','Alder Clinic','Cardiology',true,false,true],
      ['FM-320','Brook Practice','Orthopedics',true,true,true],
      ['FM-319','Glen Clinic','Dermatology',false,true,true],
      ['FM-318','Willow Practice','Cardiology',true,true,true],
      ['FM-317','Alder Clinic','Neurology',true,true,false],
      ['FM-316','Elm Practice','Ophthalmology',true,true,true]
    ]
  }
};

const money = cents => (cents < 0 ? '−' : '') + '$' + (Math.abs(cents)/100).toLocaleString('en-US', {minimumFractionDigits:2,maximumFractionDigits:2});

export function records(site) {
  return site.rows.map(([id, name, a, b, c, d]) => {
    if (site.noun === 'payouts') {
      const net = a-b-c;
      const gap = net-d;
      return { id, name, fields: [money(net),money(d)], status: !gap ? 'Matched' : d ? 'Review' : 'Pending',
        details: {Sales:money(a),Refunds:money(-b),Fees:money(-c),Expected:money(net),Deposit:money(d)},
        note: !gap ? 'The deposit matches sales less refunds and fees. No difference remains.' :
          d ? 'The deposit is '+money(gap)+' short. Check the processor adjustment report before closing this batch.' :
          'No deposit appears against this batch yet. Leave '+money(net)+' open until the settlement arrives.' };
    }
    const checks = {'Referral order':b,'Coverage form':c,'Intake sheet':d};
    const missing = Object.keys(checks).filter(key=>!checks[key]);
    return {id, name, fields:[a,(3-missing.length)+' of 3'], status: missing.length ? 'Incomplete' : 'Ready',
      details:{Specialty:a,...Object.fromEntries(Object.entries(checks).map(([key,ok])=>[key,ok?'Received':'Missing']))},
      note: missing.length ? 'Missing '+missing.join(', ').toLowerCase()+'. Intake owns this packet until all three documents are present.' :
        'All three documents are present. The scheduling team can review this packet next.' };
  });
}
