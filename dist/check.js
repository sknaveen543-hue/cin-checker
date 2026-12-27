const states = {
 AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh', AS:'Assam',
 BR:'Bihar', CH:'Chandigarh', CG:'Chhattisgarh', DD:'Daman and Diu', DL:'Delhi',
 DN:'Dadra and Nagar Haveli', GA:'Goa', GJ:'Gujarat', HP:'Himachal Pradesh', HR:'Haryana',
 JH:'Jharkhand', JK:'Jammu and Kashmir', KA:'Karnataka', KL:'Kerala', LA:'Ladakh',
 LD:'Lakshadweep', MH:'Maharashtra', ML:'Meghalaya', MN:'Manipur', MP:'Madhya Pradesh',
 MZ:'Mizoram', NL:'Nagaland', OR:'Odisha', PB:'Punjab', PY:'Puducherry', RJ:'Rajasthan',
 SK:'Sikkim', TN:'Tamil Nadu', TG:'Telangana', TR:'Tripura', UP:'Uttar Pradesh',
 UT:'Uttarakhand', UR:'Uttarakhand', WB:'West Bengal'
}
const types = {
 PLC:'Public limited', PTC:'Private limited', OPC:'One-person company',
 GOI:'Union government company', SGC:'State government company',
 NPL:'Not-for-profit (Section 8)', FLC:'Foreign company (public)', FTC:'Foreign subsidiary (private)',
 ULL:'Unlimited liability (public)', ULT:'Unlimited liability (private)',
 GAP:'Guarantee & association (public)', GAT:'Guarantee & association (private)'
}
const currentYear = Number(new Intl.DateTimeFormat('en-IN',{year:'numeric',timeZone:'Asia/Kolkata'}).format(new Date()))
function check(input, line=1) {
 const id = input.trim().replace(/[a-z]/g, c=>c.toUpperCase())
 const errors = []
 const row = {line,id,errors,entity:'Unknown',listing:'—',state:'—',year:'—',type:'—'}
 if (!id) errors.push('Enter a CIN or LLPIN.')
 else if (!/^[LU]\d{5}/.test(id) && id.length <= 12 && (/^[A-Z]{3}([0-9]|[^A-Z])/.test(id) || id.includes('-') || id.length===8 && /\d{4}$/.test(id))) {
   row.entity='LLP'
   if (id.length!==8) errors.push('LLPIN needs 8 characters, received '+id.length+'.')
   if (!/^[A-Z]{3}/.test(id) || (id.includes('-') && id.indexOf('-')!==3)) errors.push('Start with three letters A–Z.')
   if (id[3]!=='-') errors.push('Use a hyphen (-) at position 4.')
   if (!/^\d{4}$/.test(id.includes('-')?id.slice(id.indexOf('-')+1):id.slice(id.length===7?3:4))) errors.push('End with four digits.')
   if (!errors.length) Object.assign(row,{listing:'Not applicable',state:'Not encoded',year:'Not encoded',type:'Limited liability partnership'})
 } else if (id.length!==21) {
   if (/^[LU]\d/.test(id)) row.entity='Company'
   if(row.entity==='Company') errors.push('CIN needs 21 characters. Received '+id.length+' ('+Math.abs(21-id.length)+(id.length<21?' missing).':' extra).'))
   else errors.push('Received '+id.length+' characters. Expected a 21-character CIN or an 8-character LLPIN (AAA-1234).')
 } else {
   row.entity='Company'
   const state=id.slice(6,8), year=id.slice(8,12), type=id.slice(12,15)
   if (!/^[LU]/.test(id)) errors.push('Position 1 must be L (listed) or U (unlisted).')
   else row.listing=id[0]==='L'?'Listed':'Unlisted'
   if (!/^\d{5}$/.test(id.slice(1,6))) errors.push('Industry code (2–6) must be five digits.')
   if (!states[state]) errors.push('Unknown state code “'+state+'” at 7–8.')
   else row.state=states[state]
   if (!/^\d{4}$/.test(year) || +year<1850 || +year>currentYear) errors.push('Year (9–12) must be four digits from 1850 to '+currentYear+'.')
   else row.year=year
   if (!types[type]) errors.push('Unknown company type “'+type+'” at 13–15.')
   else row.type=types[type]
   if (!/^\d{6}$/.test(id.slice(15))) errors.push('Registration number (16–21) must be six digits.')
 }
 if(errors.length && /\s/.test(id)) errors.unshift('Remove internal spaces or put each identifier on its own line.')
 return row
}
function parseList(value) {
 const seen=new Map()
 const rows=value.split(/\r\n?|\n/).flatMap((s,i)=>s.trim()?[check(s,i+1)]:[])
 for(const row of rows){
   if(seen.has(row.id)) row.duplicate=seen.get(row.id)
   else seen.set(row.id,row.line)
 }
 return rows
}
function matchesRow(r,q){
 if(!q) return true
 if(q==='listed'||q==='unlisted') return r.listing.toLowerCase()===q
 if(q==='valid'||q==='invalid') return (r.errors.length?'invalid':'valid')===q
 if(q==='llp'||q==='company') return r.entity.toLowerCase()===q
 return [r.id,r.entity,r.listing,r.state,r.year,r.type,...r.errors].join(' ').toLowerCase().includes(q)
}
if (typeof module !== 'undefined') module.exports={matchesRow,check,parseList,currentYear}
