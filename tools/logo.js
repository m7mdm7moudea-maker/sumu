const sharp=require('sharp');
(async()=>{
 const src='D:/Work/sumu/photos/fb/'+require('fs').readdirSync('D:/Work/sumu/photos/fb').find(f=>f.startsWith('85_'));
 const {data,info}=await sharp(src).extract({left:380,top:160,width:840,height:1180}).raw().ensureAlpha().toBuffer({resolveWithObject:true});
 for(let i=0;i<data.length;i+=4){const g=data[i+1];const a=Math.max(0,Math.min(255,(g-45)*2.4));data[i]=212;data[i+1]=175;data[i+2]=98;data[i+3]=a;}
 const base=sharp(data,{raw:info}).trim();
 await base.clone().resize({height:200}).png().toFile('D:/Work/sumu/web/public/media/logo-gold.png');
 // white variant for dark photo overlays
 const w=Buffer.from(data); for(let i=0;i<w.length;i+=4){w[i]=w[i+1]=w[i+2]=255;}
 await sharp(w,{raw:info}).trim().resize({height:200}).png().toFile('D:/Work/sumu/web/public/media/logo-white.png');
 // favicon / apple icon: gold mark on brand plum
 const mark=await sharp(data,{raw:info}).trim().resize({height:140}).png().toBuffer();
 for(const [size,file] of [[180,'apple-touch-icon.png'],[512,'media/icon-512.png'],[32,'favicon-32.png']]){
   const m=await sharp(mark).resize({height:Math.round(size*0.72)}).toBuffer();
   await sharp({create:{width:size,height:size,channels:4,background:'#2A0E31'}}).composite([{input:m,gravity:'center'}]).png().toFile('D:/Work/sumu/web/public/'+file);
 }
 console.log('ok');
})();
