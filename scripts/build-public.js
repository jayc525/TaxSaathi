const fs=require('node:fs')
const path=require('node:path')

const root=path.join(__dirname,'..')
const out=path.join(root,'public')
fs.rmSync(out,{recursive:true,force:true})
fs.mkdirSync(out,{recursive:true})

for(const file of ['index.html','app.js','format.js','style.css','ledger.js']){
 fs.copyFileSync(path.join(root,'frontend',file),path.join(out,file))
}
for(const name of ['react','react-dom']){
 const bundle=path.join(root,'node_modules',name,'umd',`${name}.production.min.js`)
 if(fs.existsSync(bundle)){
  fs.copyFileSync(bundle,path.join(out,`${name}.js`))
 }
}
