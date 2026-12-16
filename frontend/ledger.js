if(window.React && window.ReactDOM){
 const {createElement:h,useState}=React
 const blank=()=>({source:'Salary',gross:'',tds:'0'})
 const money=n=>'₹'+n.toLocaleString('en-IN')
 function Ledger(){
  const [rows,setRows]=useState([blank()])
  const [total,setTotal]=useState(null)
  const [error,setError]=useState('')
  const [waiting,setWaiting]=useState(false)
  function change(next){
   setRows(next)
   setTotal(null)
   setError('')
  }
  async function sum(){
   setWaiting(true)
   setError('')
   try{
    const response=await fetch('/worksheet',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows)})
    const result=await response.json()
    if(result.error)throw Error(result.error)
    setTotal(result)
   }catch(e){setError(e.message)}
   finally{setWaiting(false)}
  }
  function draft(){
   const entries=Object.entries(total.sources).map(([name,[amount,tax]])=>name+' '+money(amount)+' (TDS '+money(tax)+')')
   const box=document.querySelector('textarea')
   const text=[box.value,...entries,'What records should I gather for these amounts?'].filter(Boolean).join('\n')
   if(text.length>box.maxLength)return setError('Shorten the chat draft first.')
   box.value=text
   box.focus()
  }
  function row(item,i){
   const field=key=>({value:item[key],onChange:e=>change(rows.map((r,j)=>i===j?{...r,[key]:e.target.value}:r))})
   return h('div',{className:'payment',key:i},
    h('label',null,'Source',h('select',field('source'),['Salary','Freelance','Interest','Other'].map(x=>h('option',{key:x},x)))),
    h('label',null,'Gross ₹',h('input',{...field('gross'),inputMode:'numeric',maxLength:11})),
    h('label',null,'TDS ₹',h('input',{...field('tds'),inputMode:'numeric',maxLength:11})),
    h('button',{disabled:rows.length===1,'aria-label':'Remove row '+(i+1),onClick:()=>change(rows.filter((_,j)=>i!==j))},'×'))
  }
  return h('details',null,h('summary',null,'Income & TDS worksheet'),
   h('p',null,'Enter whole rupees for one financial year. Totals stay local unless you send the draft. This does not calculate tax due.'),
   h('fieldset',{disabled:waiting},rows.map(row),
    h('button',{disabled:rows.length>=30,onClick:()=>change([...rows,blank()])},'+ Add payment'),
    h('button',{className:'sum',onClick:sum},waiting?'Adding…':'Calculate totals'),
    h('button',{onClick:()=>change([blank()])},'Clear')),
   error&&h('div',{role:'alert'},error),
   total&&h('div',{className:'result','aria-live':'polite'},'Gross '+money(total.gross)+' · TDS '+money(total.tds)+' · After TDS '+money(total.gross-total.tds),
    h('button',{onClick:draft},'Add summary to draft ↓')))
 }
 ReactDOM.createRoot(document.getElementById('ledger')).render(h(Ledger))
}else document.getElementById('ledger').textContent='To enable the income worksheet, run npm install in TaxSaathi and refresh.'
