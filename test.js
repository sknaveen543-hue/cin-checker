const {test}=require('node:test')
const assert=require('node:assert/strict')
const {check,parseList,currentYear}=require('./dist/check')
test('listed CIN',()=>{
 const r=check(' l17110mh1973plc019786 ')
 assert.deepEqual([r.errors,r.entity,r.state,r.year,r.listing,r.type],[[],'Company','Maharashtra','1973','Listed','Public limited'])
})
test('short CIN is not an LLPIN',()=>assert.equal(check('U12345TN').entity,'Company'))
test('LLPIN has no state or year',()=>{
 const r=check('aaa-1234')
 assert.deepEqual([r.errors,r.entity,r.state,r.year],[[],'LLP','Not encoded','Not encoded'])
})
test('invalid LLPINs',()=>{
 for(const id of ['AAA1234','AA1-1234','ABC–1234','AAA-123X','AAA-12345','AAA-１２３４']) assert.ok(check(id).errors.length,id)
})
test('all six errors reported',()=>assert.equal(check('Q1234XZZ0000XXX00000A').errors.length,6))
test('future year rejected',()=>assert.match(check('U12345TN'+(currentYear+1)+'PTC123456').errors[0],/Year/))
test('company types',()=>{
 for(const code of 'PTC PLC GOI SGC ULL ULT GAT GAP FTC FLC NPL OPC'.split(' ')) assert.deepEqual(check('U12345TN2020'+code+'000012').errors,[])
})
test('blank rows, duplicates and CRLF',()=>assert.deepEqual(parseList('AAA-1234\r\n  \r\nAAA-1234').map(r=>r.line),[1,3]))
test('long input',()=>assert.equal(parseList('AAA-1234\n'.repeat(50000)).length,50000))
test('repeat references the first original line',()=>{
 const batch=parseList('\n abc-1234 \n\nABC-1234\nABC-1234')
 assert.deepEqual(batch.map(r=>r.duplicate),[undefined,2,2])
})
test('extra space gets an actionable error',()=>assert.match(check('AAA- 1234').errors[0],/internal spaces/))
test('truncated CIN explains how much is missing',()=>assert.match(check('U12345TN').errors[0],/13 missing/))
test('supported Uttarakhand code',()=>assert.equal(check('U40101UR2001SGC025866').state,'Uttarakhand'))
const {matchesRow}=require('./dist/check')
test('listed does not match unlisted, including errors mentioning listed',()=>{
 const list=parseList('L17110MH1973PLC019786\nU62011TN2023PTC123456\nX62011TN2023PTC123456')
 for(const [q,lines] of Object.entries({listed:[1],unlisted:[2],valid:[1,2],invalid:[3],maharashtra:[1]}))
  assert.deepEqual(list.filter(r=>matchesRow(r,q)).map(r=>r.line),lines)
})
test('free text is not identified as an LLP',()=>assert.equal(check('INVALID').entity,'Unknown'))
test('misplaced hyphen reports malformed prefix',()=>assert.match(check('ABCD-1234').errors.join(' '),/three letters/))
test('all single-character position errors rejected',()=>{
 for(const id of ['L17110MH1973PLC019786','AAA-1234']){
  for(let i=0;i<id.length;i++) assert.ok(check(id.slice(0,i)+'?'+id.slice(i+1)).errors.length)
 }
})
