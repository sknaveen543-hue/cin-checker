// Import only the selected column. Nothing leaves the browser.
let sheet=[], values=[], busy=false
const headerPattern=/^(cin|llpin|cin\s*[\/&-]\s*llpin|identifiers?|company (id|identification number))$/i
const cellText=value=>String(value??'').trim()
function previewColumn(){
 const index=Number($('column').value)
 values=sheet.slice(Number($('skip').checked)).map(r=>cellText(r[index])).filter(Boolean)
 $('preview').replaceChildren()
 values.slice(0,4).forEach(v=>add($('preview'),'code',v.slice(0,64)))
 const tooMany=values.length>100000
 const multiline=values.some(v=>/[\r\n]/.test(v))
 $('amount').textContent=tooMany?'Use at most 100,000 identifiers per file.':multiline?'Use one identifier per cell. Remove embedded line breaks.':
   values.length+' non-empty cells. '+(input.value.trim()?'These will be added below your current list.':'')
 $('confirmImport').disabled=tooMany||multiline||!values.length
}
async function loadFile(file){
 if(!file||busy) return
 const ext=file.name.split('.').pop().toLowerCase()
 const warn=msg=>{$('warning').textContent=msg}
 warn('')
 $('imported').textContent=''
 if(!['csv','txt','tsv','xlsx'].includes(ext)) return warn('Choose an .xlsx, .csv, .tsv or .txt file. Save older Excel files as .xlsx first.')
 if(file.size>2*1024*1024) return warn('File exceeds 2 MB. Split it into smaller files.')
 busy=true
 $('upload').disabled=true
 $('imported').textContent='Reading file…'
 warn('')
 try{
   if(ext==='xlsx') sheet=await readXlsxFile(file,{trim:true})
   else {
     const text=(await file.text()).replace(/^\uFEFF/,'')
     if(text.includes('\0')) throw Error()
     if(ext==='txt') sheet=text.split(/\r\n?|\n/).map(line=>[line])
     else{
       const parsed=Papa.parse(text,{delimiter:ext==='tsv'?'\t':'',delimitersToGuess:[',',';','\t'],skipEmptyLines:'greedy'})
       if(parsed.errors.some(e=>e.type==='Quotes')) return warn('Unclosed or misplaced quotes in CSV. Check the file and try again.')
       sheet=parsed.data
     }
   }
   sheet=sheet.filter(r=>r.some(v=>cellText(v)))
   if(!sheet.length) return warn('No values found. Check the first sheet or choose another file.')
   const width=sheet.reduce((n,r)=>Math.max(n,r.length),0)
   if(width>256||sheet.length>100001) return warn('Use a smaller table with up to 256 columns and 100,000 data rows.')
   $('sourceInfo').textContent=file.name+(ext==='xlsx'?' · First worksheet':'')
   $('column').replaceChildren()
   for(let i=0;i<width;i++) add($('column'),'option','Column '+(i+1)+' · '+cellText(sheet[0][i]).slice(0,45)).value=i
   const guess=sheet[0].findIndex(v=>headerPattern.test(cellText(v)))
   $('column').value=Math.max(0,guess)
   $('skip').checked=guess>=0
   previewColumn()
   $('importDialog').showModal()
 }catch{warn('Could not read this file. Try an unprotected .xlsx or UTF-8 CSV.')}
 finally{
   busy=false
   $('upload').disabled=false
   $('imported').textContent=''
   if(!$('importDialog').open) sheet=[]
 }
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''}
$('column').onchange=$('skip').onchange=previewColumn
$('cancelImport').onclick=()=>$('importDialog').close()
$('importDialog').onclose=()=>{if(busy||$('importDialog').open) return;sheet=[];values=[];$('preview').replaceChildren();$('column').replaceChildren();$('sourceInfo').textContent=''}
$('importForm').onsubmit=e=>{
 e.preventDefault()
 if($('confirmImport').disabled) return
 input.value=(input.value.trim()?input.value.replace(/\n+$/,'')+'\n':'')+values.join('\n')
 edit()
 $('imported').textContent='Added '+values.length+(values.length===1?' identifier':' identifiers')+'. Review the list and select Check identifiers.'
 $('importDialog').close()
 $('run').focus()
}
const panel=document.querySelector('.panel')
panel.ondragover=e=>{
 if(!e.dataTransfer.types.includes('Files')) return
 e.preventDefault()
 panel.classList.add('dragging')
}
panel.ondragleave=e=>{if(!panel.contains(e.relatedTarget)) panel.classList.remove('dragging')}
panel.ondrop=e=>{
 if(!e.dataTransfer.files.length) return
 e.preventDefault()
 panel.classList.remove('dragging')
 if(e.dataTransfer.files.length!==1) $('warning').textContent='Drop one file at a time.'
 else loadFile(e.dataTransfer.files[0])
}
