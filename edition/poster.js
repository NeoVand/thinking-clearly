// Type and image positions are shared by the PDF, PNG and print preview.
;(() => {
  const ink='#21170e',red='#ae290f',petrol='#00555a';
  const portrait=e=>e.id==='inattentional-blindness'?'ornaments/whale':'folio/'+e.plate;
  const portraitAlt=e=>e.id==='inattentional-blindness'?'A whale breaches beside a tiny lighthouse.':window.folioArt[e.plate];
  const vignette=k=>/^s\d+$/.test(k)?'prints/'+k:'press-'+k;
  const type=(family,size,weight,color=ink,italic=false,spacing=0)=>({
    family,size,weight,color,italic,tracking:spacing*size
  });
  const display=(n,italic=false,color=ink)=>type('Print',n,italic?700:746,color,italic,-.027);
  const roman=n=>type('News',n,480);
  const italic=n=>type('News',n,705,red,true,-.009);
  const label=(n,color=petrol)=>type('DM',n,675,color,false,-.012);
  const font=t=>(t.italic?'italic ':'')+t.weight+' '+t.size+'px '+t.family+', Georgia, serif';
  function set(ctx,t){
    ctx.font=font(t);
    if('letterSpacing' in ctx)ctx.letterSpacing=t.tracking+'px';
  }
  async function ready(){
    await Promise.all([display(64),display(39,true),italic(26),roman(20),label(15),
      type('AlegreyaSC',24,800)].map(t=>document.fonts.load(font(t))));
  }
  // Wrap the body to a ragged right edge, with shorter lines around a cut.
  function wrap(measure,words,limit){
    const lines=[];
    let start=0;
    while(start<words.length){
      let end=start+1;
      const max=typeof limit==='function'?limit(lines.length):limit;
      while(end<words.length && measure(words.slice(start,end+1).join(' '))<=max)end++;
      if(end>start+2 && end===words.length-1 && measure(words.slice(end-1).join(' '))<max*.86)end--;
      lines.push(words.slice(start,end).join(' '));
      start=end;
    }
    return lines;
  }
  function plan(e,{guide=false}={}){
    const ctx=document.createElement('canvas').getContext('2d');
    const measures=new Map(),images=[],lines=[];
    function measure(s,t){
      const id=font(t)+'/'+t.tracking+'/'+s;
      if(!measures.has(id)){set(ctx,t);measures.set(id,ctx.measureText(s).width)}
      return measures.get(id);
    }
    function text(s,t,x,y,center=false,href=''){
      const w=measure(s,t);
      lines.push({s,t,x:center?x-w/2:x,y,w,href});
    }
    function image(path,x,y,w,h,alt='',mask=''){
      images.push({path,x,y,w,h,alt,mask});
    }
    function split(s,t,w,balance=false){
      const words=s.split(' '),m=a=>measure(a,t);
      let result=wrap(m,words,w);
      if(balance && result.length>1){
        let low=Math.max(...words.map(m)),high=w;
        for(let j=0;j<8;j++){
          const mid=(low+high)/2,trial=wrap(m,words,mid);
          if(trial.length===result.length){result=trial;high=mid}
          else low=mid;
        }
      }
      return result;
    }
    function fit(s,style,max,w,n){
      for(let size=max;size>=12;size--){
        const t=style(size),rows=split(s,t,w,true);
        if(rows.length<=n&&rows.every(r=>measure(r,t)<=w))return {rows,t};
      }
      throw Error('Poster title too wide: '+s);
    }
    function block(rows,t,x,y,step,center=false,href=''){
      rows.forEach((s,j)=>text(s,t,x,y+j*step,center,href));
      return y+rows.length*step;
    }
    // The opening alternates across facing pages. No cropping the engraving.
    const index=atlas.indexOf(e),group=byGroup[slug(e.family)].index;
    const verso=index%2===1;
    const center=verso?709:251,mainWidth=407;
    const title=fit(e.name,n=>display(n),87,mainWidth,2);
    // The second name lives with the title, never on top of the artwork.
    const alias=e.aliases.length?fit('Also called '+e.aliases.join(' · '),n=>label(n),17,mainWidth,3):null;
    const aliasHeight=alias?8+alias.rows.length*alias.t.size*1.18:0;
    const quote=fit(e.thought,italic,32,mainWidth,2);
    const lead=fit(e.idea,roman,24,mainWidth,7);
    const heading=type('AlegreyaSC',24,800,red,false,.036);
    const sizes=[heading.size,title.rows.length*title.t.size*1.045,
      quote.rows.length*quote.t.size*1.08,lead.rows.length*lead.t.size*1.22];
    const textHeight=aliasHeight+sizes.reduce((a,b)=>a+b,0);
    const gap=Math.min(26,(533-textHeight)/3);
    let y=320-(textHeight+gap*3+66)/2;
    image('print-house/ornament-'+group,center-193,y,386,58);
    y+=68;
    const brand=display(25,true);
    const number=e.family+' '+String(index+1).padStart(2,'0');
    const left=center-(measure('Second Look',brand)+measure(number,heading)+26)/2;
    const baseline=y+heading.size*.78;
    text('Second Look',brand,left,baseline,false,'#wall');
    text('·',heading,left+measure('Second Look',brand)+13,baseline,true);
    text(number,heading,left+measure('Second Look',brand)+26,baseline,false,'#wall');
    y+=sizes[0]+gap;
    const titleStart=lines.length;
    block(title.rows,title.t,center,y+title.t.size*.75,1.045*title.t.size,true);
    for(const l of lines.slice(titleStart))l.heading=true;
    y+=sizes[1];
    if(alias)block(alias.rows,alias.t,center,y+8+alias.t.size*.8,alias.t.size*1.18,true);
    y+=aliasHeight+gap;
    block(quote.rows,quote.t,center,y+quote.t.size*.8,quote.t.size*1.08,true);
    y+=sizes[2]+gap;
    block(lead.rows,lead.t,center,y+lead.t.size*.8,lead.t.size*1.22,true);
    image(portrait(e),verso?29:469,18,462,616,portraitAlt(e));
    image('atelier/sprig',213,631,152,39);
    text('In real life',display(36),480,666,true);
    image('atelier/sprig',595,631,152,39);
    images.at(-1).flip=true;
    const columns=[48,501],cw=411;
    const remaining=lines.length,prevImages=images.length;
    function details(size){
      const body=roman(size),step=size*1.19;
      const ends=e.cases.map(([name,copy,alt],i)=>{
        const x=columns[i],thumb=121;
        image(vignette(e.spots[i]),x,0,thumb,thumb,alt,'atelier/edge'+((index*2+i)%9));
        const inset=thumb+14;
        const head=fit(name,n=>display(n,true,red),26,cw-inset,2);
        const begin=block(head.rows,head.t,x+inset,head.t.size*.84,head.t.size*1.05)+size*.29;
        const indented=j=>begin+j*step-size*.78<thumb+4;
        const rows=split(copy,body,j=>cw-(indented(j)?inset:0));
        rows.forEach((r,j)=>text(r,body,x+(indented(j)?inset:0),begin+j*step));
        return Math.max(thumb,begin+(rows.length-1)*step+size*.26);
      });
      const stories=Math.max(...ends);
      const notesAt=lines.length,marksAt=images.length;
      const refs=e.sources.filter(([,url])=>!e.historySources.some(h=>h[1]===url));
      const historical=refs.length?e.historySources:e.historySources.filter(([,url])=>!e.sources.some(h=>h[1]===url));
      const notes=Math.max(...[e.history,e.note].map((copy,i)=>{
        const x=columns[i],t=label(size*.715);
        image('atelier/'+(i?'book':'quill'),x,0,42,36);
        text(i?'Research notes':'History',display(30),x+52,29);
        const rows=split(copy,body,cw);
        let lineY=block(rows,body,x,46+size*.81,step)+size*.18;
        for(const [source,url] of (i?(refs.length?refs:e.sources):historical)){
          lineY=block(split(source,t,cw),t,x,lineY,t.size*1.19,false,url)+2;
        }
        return lineY-t.size*.75;
      }));
      const applyAt=lines.length,compassAt=images.length;
      const q=fit(e.question,n=>display(n,true,petrol),27,770,2);
      image('atelier/rose',55,0,66,77);
      const a=block(q.rows,q.t,139,q.t.size*.84,q.t.size*1.06)+size*.32;
      const tips=split(e.action,body,770);
      block(tips,body,139,a,step);
      const practical=Math.max(77,a+(tips.length-1)*step+size*.25);
      // Distribute the extra space in short stories between sections.
      const room=1290-673-stories-notes-practical;
      if(room<70)return false;
      const space=room/3.6;
      const offsets=[673+space*.61,673+stories+space*1.68,673+stories+notes+space*2.75];
      lines.forEach((l,i)=>{if(i>=remaining)l.y+=offsets[i<notesAt?0:i<applyAt?1:2]});
      images.forEach((m,i)=>{if(i>=prevImages)m.y+=offsets[i<marksAt?0:i<compassAt?1:2]});
      return true;
    }
    let bodySize=20.6;
    for(;;bodySize-=.25){
      lines.length=remaining;
      images.length=prevImages;
      if(details(bodySize))break;
      if(bodySize<15.5)throw Error('Poster copy does not fit: '+e.name);
    }
    const related=window.connections[e.id].map(([id])=>lookup[id]);
    // Navigation lives in the interactive book. The ink edition uses a
    // source credit in the same space, with no unusable buttons on paper.
    const address='neovand.github.io/thinking-clearly';
    const online=label(15,red),back=label(15);
    const linkStart=guide?790-measure('Back to poster',back):912-measure(address,online);
    let linkSize=16;
    while(related.reduce((sum,v)=>sum+measure(v.name,label(linkSize)),0)>linkStart-207)linkSize-=.25;
    const link=label(linkSize);
    text('See also',display(20,true),49,1303);
    let x=142;
    related.forEach(({name,id},i)=>{
      text(name,link,x,1303,false,'#item-'+id);
      x+=measure(name,link);
      if(i<related.length-1){text('·',display(20,false,red),x+10,1303,true);x+=20}
    });
    if(guide){
      text('Back to poster',back,linkStart,1303,false,'#wall');
      text('Try it online',online,912-measure('Try it online',online),1303,false,'#posters/'+e.slug);
    }else text(address,online,linkStart,1303);
    image('print-house/shore-'+group,18,1313,924,117);
    return {images,lines,bodySize};
  }

  async function draw(c,sheet,load){
    const assets=new Map();
    const get=path=>{
      if(!assets.has(path))assets.set(path,load(path));
      return assets.get(path);
    };
    await Promise.all(sheet.images.flatMap(m=>[get(m.path),m.mask&&get(m.mask)]));
    if(!c.canvas.isConnected)return;
    c.save();
    c.globalCompositeOperation='multiply';
    for(const {path,x,y,w,h,mask,flip} of sheet.images){
      let src=await get(path);
      if(mask){
        const cut=document.createElement('canvas');
        cut.width=cut.height=360;
        const m=cut.getContext('2d');
        m.drawImage(src,0,0,360,360);
        m.globalCompositeOperation='destination-out';
        m.drawImage(await get(mask),0,0,360,360);
        src=cut;
      }
      const scale=Math.min(w/src.width,h/src.height);
      const a=src.width*scale,b=src.height*scale;
      c.save();
      if(flip){c.translate(x*2+w,0);c.scale(-1,1)}
      c.drawImage(src,x+(w-a)/2,y+(h-b)/2,a,b);
      c.restore();
      if(mask)src.width=0;
    }
    c.restore();
    c.textAlign='left';
    for(const {s,t,x,y} of sheet.lines){
      set(c,t);
      c.fillStyle=t.color;
      c.fillText(s,x,y);
    }
  }
  window.posterPortrait=portrait;
  window.posterPage={plan,ready,draw};
})();
