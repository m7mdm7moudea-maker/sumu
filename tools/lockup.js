// Official lockup (mark + "SUMU") from the brand's square logo image, purple keyed out.
const sharp=require('sharp'),fs=require('fs');
(async()=>{
 const src='D:/Work/sumu/photos/fb/'+fs.readdirSync('D:/Work/sumu/photos/fb').find(f=>f.startsWith('85_'));
 const meta=await sharp(src).metadata();
 const {data,info}=await sharp(src).extract({left:300,top:120,width:1000,height:meta.height-170}).raw().ensureAlpha().toBuffer({resolveWithObject:true});
 const gold=Buffer.from(data), white=Buffer.from(data);
 for(let i=0;i<data.length;i+=4){const a=Math.max(0,Math.min(255,(data[i+1]-45)*2.4));
   gold[i]=212;gold[i+1]=175;gold[i+2]=98;gold[i+3]=a; white[i]=white[i+1]=white[i+2]=255;white[i+3]=a;}
 await sharp(gold,{raw:info}).trim().resize({height:360}).png().toFile('D:/Work/sumu/web/public/media/logo-lockup-gold.png');
 await sharp(white,{raw:info}).trim().resize({height:360}).png().toFile('D:/Work/sumu/web/public/media/logo-lockup-white.png');
 console.log('ok', meta.width, meta.height);
})();
