function spoken(text){
 return text.replace(/^ *(?:#{1,6}|>|[-*+]) +/gm,'').replace(/(\d) +\* +(?=\d)/g,'$1 × ').replace(/[*_\x60]/g,'').trim()
}
function formatted(element,text){
 element.replaceChildren()
 text.split(/(\*\*[^*]+\*\*|__[^_]+__)/g).forEach((part,index)=>{
 if(index%2){
 const bold=document.createElement('strong')
 bold.textContent=part.slice(2,-2)
 element.append(bold)
 }else element.append(part.replace(/^\* /gm,'• '))
 })
}
if(typeof module!=='undefined')module.exports={spoken,formatted}
