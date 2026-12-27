const $ = id => document.getElementById(id)
const paths = {
 moon:'M21 14A9 9 0 1 1 10 3A8 8 0 0 0 21 14Z',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 1V3 M12 21V23 M1 12H3 M21 12H23 M4 4L6 6 M18 18L20 20 M4 20L6 18 M18 6L20 4',
 upload:'M12 16V3 M7 8L12 3L17 8 M4 15V21H20V15',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 lock:'M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 15V17',
 sample:'M5 3H15L20 8V21H5Z M14 3V9H20 M9 13H16 M9 17H14',
 check:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M8 12L11 15L16 9',
 download:'M12 3V15 M7 10L12 15L17 10 M4 16V21H20V16'
}
document.querySelectorAll('i').forEach(i=>{
 i.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i.dataset.icon]+'"/></svg>'
})
for(const [name,map] of Object.entries({states,types})) {
 $(name).textContent=Object.entries(map).map(([key,value])=>key+' · '+value).join('\n')
}
$('guide').onclick=()=>$('help').showModal()
$('close').onclick=()=>$('help').close()
function add(parent,tag,value='',cls='') {
 const el=document.createElement(tag)
 el.textContent=value
 el.className=cls
 parent.append(el)
 return el
}
function breakdown(llp) {
 $('partTitle').textContent=llp?'How to read an LLPIN':'How to read a CIN'
 $('cin').setAttribute('aria-pressed',!llp)
 $('llp').setAttribute('aria-pressed',llp)
 const fields=llp?[['AAA','Letters'],['-','Hyphen'],['1234','Digits']]:
 [['L','Listing'],['17110','Industry'],['MH','State'],['1973','Year'],['PLC','Type'],['019786','Registration']]
 const palette=[['#344acb','#e9edff'],['#7040bf','#f2ebff'],['#007867','#def7f1'],['#a24d0a','#fff1df'],['#a53276','#fce8f4'],['#116897','#e2f3ff']]
 $('parts').replaceChildren()
 fields.forEach(([value,label],i)=>{
   const part=add($('parts'),'div','','part')
   part.style.setProperty('--tone',palette[i][0])
   part.style.setProperty('--tint',palette[i][1])
   add(part,'b',value)
   part.append(label)
 })
}
$('cin').onclick=()=>breakdown(false)
$('llp').onclick=()=>breakdown(true)
breakdown(false)

const input=$('ids'), results=$('results'), pageSize=25
let lineCount=1, rows=[], visible=[], page=0, filter='All', editing
let groups={}
function syncLines(){
 const offset=Math.floor(input.scrollTop/28)
 $('numbers').textContent=Array.from({length:lineCount>6?10:6},(_,i)=>offset+i+1).join('\n')
 $('numbers').scrollTop=input.scrollTop%28
}
function edit(){
 $('imported').textContent='' 
 results.hidden=true
 rows=visible=[]
 groups={}
 $('rows').replaceChildren()
 $('search').value=''
 $('warning').textContent=''
 lineCount=input.value.split("\n").length
 const n=input.value.split('\n').filter(v=>v.trim()).length
 $('count').textContent=n.toLocaleString('en-IN')+' identifier'+(n===1?'':'s')
 $('clear').hidden=!input.value
 $('sample').hidden=!!input.value.trim()
 syncLines()
}
input.oninput=edit
input.onscroll=syncLines
$('sample').onclick=()=>{
 input.value=['L17110MH1973PLC019786','AAA-1234','U62011TN2023PTC123456','U12345ZZ2020OPC000123','ABC1234','aaa-1234'].join('\n')
 edit()
}
$('clear').onclick=()=>{input.value='';edit();input.focus()}
const fields={entity:'Entity',listing:'Listing',state:'State / UT',year:'Year',type:'Company type'}
function render(){
 $('rows').replaceChildren()
 $('notice').textContent=visible.length+' of '+rows.length+' rows · Format only. Registration is unverified.'
 $('download').disabled=!visible.length
 if(!visible.length) add($('rows'),'p','No matches. Clear the search or change the filter.')
 const start=page*pageSize
 visible.slice(start,start+pageSize).forEach(r=>{
   const article=add($('rows'),'article')
   const bar=add(article,'div','','bar')
   const title=add(bar,'div','','identity')
   add(title,'small','#'+r.line)
   add(title,'code',r.id.length>100?r.id.slice(0,97)+'…':r.id)
   const tools=add(bar,'div','','tools')
   add(tools,'span',r.errors.length?'Invalid':'Valid',r.errors.length?'bad':'')
   const editButton=add(tools,'button','Edit')
   editButton.setAttribute('aria-label','Edit line '+r.line)
   editButton.onclick=()=>openEditor(r)
   if(r.duplicate) add(article,'div','Duplicate of line '+r.duplicate,'duplicate')
   for(const error of r.errors) add(article,'div',error,'error')
   if(r.entity==='Unknown' || (r.entity==='LLP' && r.errors.length)) return
   const dl=add(article,'dl')
   for(const [key,label] of Object.entries(fields)){
     const col=add(dl,'div')
     add(col,'dt',label)
     add(col,'dd',r[key])
   }
 })
 $('pager').hidden=visible.length<=pageSize
 $('prev').disabled=!page
 $('next').disabled=start+pageSize>=visible.length
 $('range').textContent=(start+1)+'–'+Math.min(start+pageSize,visible.length)+' of '+visible.length
}
function show(){render();results.focus({preventScroll:true});results.scrollIntoView()}
$('prev').onclick=()=>{page--;show()}
$('next').onclick=()=>{page++;show()}
function applyFilters(){
 const q=$('search').value.trim().toLowerCase()
 visible=groups[filter].filter(r=>matchesRow(r,q))
 page=0
 for(const b of $('filters').children) b.setAttribute('aria-pressed',b.dataset.filter===filter)
 render()
}
$('search').oninput=applyFilters
function refresh(){
 rows=parseList(input.value)
 groups={All:rows,Valid:rows.filter(r=>!r.errors.length),Invalid:rows.filter(r=>r.errors.length),Repeats:rows.filter(r=>r.duplicate)}
 if(!groups[filter].length) filter='All'
 results.hidden=false
 $('filters').replaceChildren()
 for(const [name,group] of Object.entries(groups)){
   if(name==='Repeats'&&!group.length) continue
   const button=add($('filters'),'button',name+' '+group.length)
   button.dataset.filter=name
   button.disabled=!group.length
   button.onclick=()=>{filter=name;applyFilters()}
 }
 applyFilters()
}
$('run').onclick=()=>{
 if(!input.value.trim()){
   $('warning').textContent='Enter at least one identifier or try the sample data.'
   input.focus()
   return
 }
 filter='All'
 $('search').value=''
 refresh()
 show()
}
function previewEdit(){
 const row=check($('replacement').value)
 $('save').disabled=!row.id
 $('feedback').textContent=row.errors.length?row.errors.join(' '):'Valid format · '+(row.entity==='LLP'?'LLP':[row.type,row.state,row.year].join(' · '))
 $('feedback').className=row.errors.length?'error':'ok'
}
function openEditor(row){
 editing=row.line
 $('editTitle').textContent='Edit line '+editing
 $('replacement').value=input.value.split('\n')[editing-1]
 previewEdit()
 $('fix').showModal()
 $('replacement').focus()
}
$('replacement').oninput=previewEdit
$('cancel').onclick=()=>$('fix').close()
$('change').onsubmit=e=>{
 e.preventDefault()
 if(!$('replacement').value.trim()) return
 const lines=input.value.split('\n')
 lines[editing-1]=$('replacement').value.trim()
 input.value=lines.join('\n')
 $('imported').textContent=''
 syncLines()
 $('fix').close()
 filter='All'
 $('search').value=''
 refresh()
 page=Math.floor(rows.findIndex(r=>r.line===editing)/pageSize)
 render()
 const target=$('rows').children[rows.findIndex(r=>r.line===editing)%pageSize]
 target.classList.add('updated')
 target.querySelector('button').focus({preventScroll:true})
 target.scrollIntoView({block:'center'})
 $('notice').textContent='Line '+editing+' updated. All rows rechecked.'
}
input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('run').click()}}
function quote(value){
 const s=String(value)
 return '"'+(/^[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
}
$('download').onclick=()=>{
 const data=[['Line','Duplicate of line','Identifier','Format',...Object.values(fields),'Errors'],
 ...visible.map(r=>[r.line,r.duplicate||'',r.id,r.errors.length?'Invalid':'Valid',...Object.keys(fields).map(k=>r[k]),r.errors.join(' ')])]
 const csv=data.map(row=>row.map(quote).join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
 link.download='identifier-checks.csv'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
edit()

// Draw a static dotted wave once per size change. No animation loop.
function drawWave(){
 const canvas=$('wave'), ctx=canvas.getContext('2d')
 const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(devicePixelRatio,2)
 canvas.width=w*scale
 canvas.height=h*scale
 ctx.scale(scale,scale)
 for(let i=0;i<46;i++){
   const t=i/45
   for(let x=0;x<w;x+=6){
     const u=x/w
     const y=h*(.61+.24*Math.sin(6*u+2*t)+.13*Math.sin(9*u-2*t)+.44*(t-.5))
     ctx.fillStyle='rgba(70,235,216,'+(.18+.7*t)*Math.min(1,u*3)+')'
     ctx.beginPath()
     ctx.arc(x,y,.65+.65*t,0,Math.PI*2)
     ctx.fill()
   }
 }
}
new ResizeObserver(drawWave).observe($('wave'))

function setTheme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light'
 $('theme').querySelector('path').setAttribute('d',dark?paths.sun:paths.moon)
 const label=dark?'Switch to light mode':'Switch to dark mode'
 $('theme').title=label
 $('theme').setAttribute('aria-label',label)
}
try { setTheme(localStorage.getItem('checker-theme')==='dark') } catch { setTheme(false) }
$('theme').onclick=()=>{
 setTheme(document.documentElement.dataset.theme!=='dark')
 try { localStorage.setItem('checker-theme',document.documentElement.dataset.theme) } catch {}
}
