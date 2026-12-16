(()=>{
const api=async(path,body)=>{
 const r=await fetch('api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json','X-Map-Action':'update'},body:JSON.stringify(body)}:{cache:'no-store'})
 let data
 try{data=await r.json()}catch{throw Error('Bid tracking requires the connected NHA website.')}
 if(!r.ok)throw Error(data.message||'Unable to reach bid tracking.')
 return data
}
let nonce,signature
window.recordBid=async record=>{
 const key=[record.site,record.kind,record.crop,record.demo].join('/')
 if(!record.id&&(!nonce||key!==signature)){signature=key;nonce=crypto.randomUUID()}
 const entry=await api('bids',{...record,demo:!!record.demo,...(!record.id?{nonce}:{})})
 nonce=null
 return entry
}
window.atlasApi=api
})()
