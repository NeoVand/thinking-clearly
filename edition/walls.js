// Each little story is a short telling of the first scene on the reading page.
// Keep the same punch line in the compact view, even on the narrowest screen.
;(() => {
  const scenes = {
    0: 'You love the apartment. Five tenants say the bar keeps them awake. You trust the one who sleeps well.',
    1: 'A better bike costs $140. You choose a $180 repair instead because you’ve already spent $300 on your bike.',
    2: 'A family of six picks an ice cream stand at random. You join the line because the ice cream must be better.',
    3: 'The seller asks $800 for a camera. You pay $650 and feel lucky. Three just like it recently sold for $480 each.',
    4: 'You allow twenty minutes per wall and expect to finish painting by lunch. At noon you’re still buying supplies.',
    5: 'You need a six to win. After ten rolls without one, you feel sure your chances have improved.',
    p0: 'After a tiny studio, the next one feels huge. You sign without measuring. Your sofa blocks the front door.',
    p1: 'A courier delivers 95% of parcels on time. You’re ready to sign until you hear that 5 in every 100 arrive late.',
    p2: 'You recall the first applicant’s handshake and the last one’s joke. Which of the others caught the budget error?',
    p3: 'One angry video about your new logo gets a meeting. Forty emails from customers charged twice sit unread.',
    p4: 'You count your daughter’s eight turns in a recital video. Only on replay do you see the dog cross the stage.',
    p5: 'Your shop gets no complaints. No delivery questions either. You try the contact form. Your message never arrives.',
    p6: 'A friend finds bedbugs in her hotel mattress. As you pack, you start to think half the hotels in town have them.',
    p7: 'You spend the last of the coat fund on the boy in the video. Three other families applied with forms and no photos.',
    p8: 'Two train cancellations make the news and cost you an hour. Twenty routine delays cost you three hours and twenty minutes.',
    p9: 'You love that your new kitchen scale sends weights to your phone. By the third cake you’re writing them on the flour bag.',
    p10: 'You love the cottage’s orchard and barely notice a crack like the one that worried you at another house.',
    p11: 'Visitors miss the entrance. As a sign designer, you plan a bigger arrow. Trimming the hedge reveals the old one.',
    p12: 'You know the piano piece by heart. At the audition you think about each finger and miss the first chord.',
    p13: 'After choosing tiles, taps and handles, you’re tired of deciding. You accept the suggested oven. Your pan won’t fit.',
    p14: 'Every open bakery on the street sells sourdough. You think it’s the secret to staying open. Four closed shops sold it too.',
    p15: 'A week of art camp seems to produce brilliant painters. Then you learn that applicants must submit three finished portraits.',
    p16: 'The library asks lunchtime visitors about staying open past five. Few want it. Who asked the people still at work?',
    p17: 'A lottery splits runners into teams. Slower runners switch from hills to the track. The hill team averages faster times.',
    p18: 'A café’s sales chart shows revenue doubling. It starts when scaffolding blocked the door. Sales are back to normal.',
    p19: 'The coach says replies will prove your ad worked. No one replies. She says the silence shows serious interest.',
    p20: 'Your café adds outdoor tables during a heat wave. Lemonade sales double. So do sales at a café with no tables.',
    p21: 'You tell readers a rainy weekend inspired your first novel. An old email shows you’d written three chapters by then.',
    p22: 'A used desk fits your room perfectly. The moment you hear that a boss you hated owned it, you no longer want it.',
    p23: '“You enjoy company but sometimes need a quiet evening.” The report seems to know you well. Your roommate got the same line.',
    p24: 'You say you visit a café for the soup. Even when your favorite is on the menu, you walk past if the window seat is taken.',
    p25: 'You follow the guide’s lesson on tide tables. The next day you can’t tell what time the tide will be highest that afternoon.',
    p26: '“We need a bigger hall because this one’s too small.” Everyone nods. You ask how many people had to stand last time.',
    p27: 'You spot every fake email in a training quiz. On the way home, you tap a suspicious link in a text about a missed parcel.',
    p28: 'Only one ferry gets you to the wedding on time. The last seat sells while you compare lunch menus on all three boats.',
    p29: 'A woman boards your flight with a violin case. You picture a professional on tour. Students fly with violins too.',
    p30: 'You’d pay $20 to protect a vase with a 1 in 10 chance of breaking. You hear it’s really 1 in 10,000. You’d still pay $20.',
    p31: 'You put the chance of your cousin buying a cottage this year at 40%. For a cottage by the sea, you say 60%.',
    p32: 'You pick a goalkeeper for her 100% save rate on penalties. Then you learn she’s faced only two.',
    p33: 'Nine neighbors give $10 each for a party. One gives $910. Asking for the average next year means asking everyone for $100.',
    p34: 'The slowest racer joins the beginners as their fastest runner. Both teams’ average speeds rise. Nobody runs faster.',
    p35: 'Three of your 200 wedding guests share a birthday. It seems impossible until you count over a million possible trios.',
    p36: 'After your slowest Saturday in years, you paint the café door yellow. Sales return to normal. You credit the paint.',
    p37: 'One of 40 coworkers picks all five match winners. You credit his system. There were only 32 possible sets of picks.',
    p38: 'Last year you won a raffle with a ticket from the middle of the stack. This year you insist on picking one from there.',
    p39: 'You erase a camera card without checking the backup. The wedding photos survive, so skipping the check seems safe.',
    p40: 'You’d love to win the weekend away. You enter the picnic hamper raffle instead. It’s the only one with a ticket count.',
    p41: 'Your band stores its gear in a borrowed basement. A pipe bursts. Replacing everything could cost over five years’ rent.',
    p42: 'The director wants an outdoor premiere. Three actors worry about rain. To avoid disagreement, nobody suggests a tent.',
    p43: 'You love hiking at dawn, so you book the family bus for 6 a.m. Half the family asks when the second bus leaves.',
    p44: 'A Nobel winner recommends an app for learning French. You buy a year’s subscription. Her prize was for research on light.',
    p45: 'The caterer’s menu is beautifully designed. You feel sure dinner will arrive on time and skip checking references.',
    p46: 'You and the car salesman swap stories about rescue dogs. You nod along to his cleaning package before hearing the price.',
    p47: 'A vendor offers you a free slice of peach. Walking away feels rude, so you buy twelve peaches. Your flight leaves tomorrow.',
    p48: 'You accept your team’s late proposal after a computer outage. Last week you rejected another for the same one-day delay.',
    p49: 'You sing the choir’s solos. A new tenor easily hits your hardest notes. Suddenly you think the choir has too many tenors.',
    p50: 'The librarian points at a shelf and moves on. You think she’s rude. Then you see 30 children waiting. She’s alone on duty.',
    p51: 'When the pies sell out, you credit your recipe. When half are left, you blame the rain. It rained both weeks.',
    p52: 'Everyone’s on kitchen duty. You wash two spoons and slip outside. By the time you return, someone has scrubbed all 12 pans.',
    p53: 'Staff earn rewards for closing requests fast. Four printer tickets closed by lunch. You’ve printed half a boarding pass.',
    p54: 'Your daughter loves to read. In June you pay her $1 per book. In July the money runs out and the books stay shut.',
    p55: 'Your builder knows the windows won’t arrive for eight weeks. To win the job, he promises a finished kitchen in six.',
    p56: 'You doubt a paid article claiming a pillow improves memory. Months later you recommend it, forgetting who paid for the ad.',
    p57: 'You bake all day and swear your dense croissants taste best. Your family tries both kinds and finishes the bakery’s first.',
    p58: 'You reject three noisy apartments. An hour after signing a lease above a bar, you tell friends you like music at bedtime.',
    p59: 'You’d pay $20 at most for a concert ticket. A friend gives you one. A minute later you refuse a $40 offer for it.',
    p60: 'A coin toss could win you $20 or cost you $20. Giving up the bill in your wallet matters more to you than gaining another.',
    p61: 'You put a jacket back because the sleeves are too short. When you hear it’s the last in your size, you reconsider.',
    p62: 'You outbid seven dealers for a sealed crate of scrap copper. Half the weight turns out to be packing material.',
    p63: 'Nobody on your trivia team would risk $60 at the start. After winning $60, everyone agrees to bet it all on a rematch.',
    p64: 'Your neighbor offers a free bookcase. Picking it up takes your last afternoon with your sister before she moves abroad.',
    p65: 'You choose a garden with shelter for your wedding. You still pay another month’s fee to hold a ballroom neither of you wants.',
    p66: 'You spend an hour comparing forty shades of white for your kitchen. You leave with another sample chart and no paint.',
    p67: 'Your concert ticket is on your phone. You leave a box ticked at checkout and pay for a souvenir ticket and postage.',
    p68: 'You picture friends backstage with the singer and dread missing out. You spend your entire food budget on a pass.',
    p69: 'You fear being blamed if you move the picnic indoors and the sun comes out. If you leave it outside, you can blame the rain.',
    p70: 'Your photos fill a quarter of the drive. The collection doubles each year. You expect three more years of space but get two.',
    p71: 'In April you choose two Fridays off in June over one in May. When that Friday in May arrives, you trade both for today.',
    p72: 'You keep closing an email because starting an apology feels awful. Tomorrow you’ll have to apologize for the delay too.',
    p73: 'Nine diners, eight chairs. Through the movie you keep counting everyone coming to dinner instead of following the plot.',
    p74: 'You’re 90% sure you’ll need 9 to 11 boxes to move. The kitchen alone takes 12. You’ve underestimated it on every move.',
    p75: 'Your software predicts 110 buns will sell on Tuesday. You sell 100. Last Tuesday’s total of 102 was closer.',
    p76: 'You count on a seat on the eight o’clock ferry. Today the bridge is closed and the usual drivers have joined the line.',
    p77: 'You pay extra for a balcony view and photograph every sunset. By August you barely look up from your crossword.',
    p78: 'You think the new drummer is shy and skip her turn to suggest a song. Afterward you say she never offers ideas.',
    p79: '“I knew they’d win,” you say after the final. Five minutes before kickoff you were asking friends which team to pick.',
    p80: 'After years of hearing your brother tell the red canoe story, you recall red paint peeling off it. A photo shows yellow.',
    p81: 'The camera cuts from the duchess to the butler and back. Only on replay do you notice her red teapot has turned blue.',
    p82: 'Small popcorn costs $4 and large costs $8. You want the small until you see a medium for $8. You order the large.',
    p83: 'You prefer a 16¢ truffle to a 1¢ plain chocolate. Both prices drop a penny. Now you want the free chocolate.',
    p84: 'You wait six hours in line. When buying a season pass, you remember the roller coaster’s big drop and fireworks at the exit.',
    p85: 'You remember how lovely the rain sounded on your tent. Your sister sends back your text. “The lake is in here with us.”',
    p86: 'You’re sure losing Sunday’s singing contest will ruin your week. You come second. By Tuesday you’re laughing over dinner.',
    p87: 'In a blizzard you order a heavy coat for your commute. In normal weather you’re too warm before you reach the bus stop.',
    p88: 'Draw a red jelly bean to win $1. A bowl with 7 reds in 100 looks more tempting than a bowl with 1 in 10.',
    p89: 'Jo delivers on time more often than Ray on both hills and flat routes. Yet Ray has the higher overall rate.'
  };

  // Carry each print's background ink into the quote below it. Matching by
  // plate keeps the color with its drawing through filtering and reordering.
  const inkByPlate = {};
  for (const [ink, ids] of Object.entries({
    marigold: '0 p6 p14 p19 p22 p24 p28 p32 p38 p40 p46 p47 p48 p52 p55 p56 p64 p70 p71 p77 p81 p84 p87',
    rose: '2 p9 p30 p42 p50 p58 p62 p66 p74 p82',
    straw: '3 p0 p1 p2 p5 p35 p43 p51 p59 p60 p69 p72 p78 p79',
    cyan: '1 p15 p16 p17 p23 p25 p29 p33 p39 p41 p49 p54 p57 p63 p67 p68 p73 p75 p83 p86',
    vermilion: '5 p4 p10 p12 p20 p26 p31 p53 p61 p65',
    marine: '4 p3 p8 p11 p13 p18 p27 p36 p37 p44 p45 p76 p80 p85 p88 p89',
    midnight: 'p7 p21 p34'
  })) {
    for (const id of ids.split(' ')) inkByPlate[id] = ink;
  }

  window.posterInk = e => inkByPlate[e.plate];
  window.wallFamily = () => {
    const id = location.hash.split('/')[2];
    return Object.hasOwn(byGroup,id) ? id : '';
  };
  window.wallEntries = () => byGroup[wallFamily()]?.articles || wall;
  // Keep existing filtered bookmarks and reader links valid. The old sheet
  // number is now a position within one continuous collection.
  window.wallURL = (id=wallFamily()) => '#' + mode + (id ? '/page-1/' + id : '');
  window.restoreWall = id => {
    if(!/^page-\d+$/.test(id))return;
    const size = mode==='life' ? 6 : 8;
    const last = Math.ceil(activeList.length/size);
    const sheet = Math.min(Number(id.slice(5)),last);
    if(sheet < 2)return;
    const card = main.querySelector('.deck')?.children[(sheet-1)*size];
    if(!card)return;
    const hash = location.hash;
    document.fonts.ready.then(()=>{
      if(!card.isConnected || hash!==location.hash)return;
      card.scrollIntoView({block:'center'});
      (card.matches('a') ? card : card.querySelector('a,button')).focus({preventScroll:true});
    });
  };

  const familyName = id=>byGroup[id] ? familyLabel(byGroup[id].family) : 'All ideas';
  window.familyRail = (life,family=wallFamily()) => {
    const href=id=>life ? wallURL(id) : '#'+(id||'posters');
    return `<button class="family-picker" type="button" aria-haspopup="dialog" aria-expanded="false">
      <span>${familyName(family)}</span><svg viewBox="0 0 16 10" aria-hidden="true"><path d="m2 2 6 6 6-6"/></svg>
    </button>
    <nav class="wall-topics" aria-label="Filter ${life?'examples':'posters'}">
      <a data-group="" href="${href('')}" aria-current="${!family}" aria-label="Show all ${life?'examples':'posters'}">All</a>
      ${sections.map(g=>`<a href="${href(g.id)}" data-group="${g.id}" aria-label="${g.family}" aria-current="${family===g.id}">${familyIcon(g.family)}<span>${g.family}</span></a>`).join('')}
    </nav>`;
  };

  // Keep the same links, active state and destinations at every width.
  // The phone guide borrows the navigation while the sheet is open.
  document.addEventListener('click',event=>{
    const picker=event.target.closest('.family-picker');
    if(!picker)return;
    const rail=picker.nextElementSibling;
    const sheet=document.createElement('dialog');
    sheet.className='family-sheet';
    sheet.setAttribute('aria-label',rail.getAttribute('aria-label'));
    sheet.innerHTML=`<div class="family-heading"><h2 tabindex="-1" autofocus>Choose a family</h2>
      <button type="button" aria-label="Close filter">${icon('close')}</button></div>`;
    for(const link of rail.querySelectorAll('a')){
      const group=byGroup[link.dataset.group];
      if(!group){
        link.dataset.prompt=atlas.length+' ideas';
        continue;
      }
      link.dataset.prompt=group.prompt;
      link.style.setProperty('--sample','url("'+asset('art/press-'+group.lead.plate+'.webp')+'")');
    }
    const phone=matchMedia('(max-width:680px)');
    function dismiss(){
      window.removeEventListener('hashchange',dismiss,true);
      phone.removeEventListener('change',dismiss);
      picker.after(rail);
      picker.setAttribute('aria-expanded','false');
      sheet.close();
      sheet.remove();
    }
    sheet.onclick=e=>{
      if(e.target.closest('button,a'))return dismiss();
      if(e.target!==sheet)return;
      const r=sheet.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
    };
    sheet.oncancel=e=>{e.preventDefault();dismiss()};
    sheet.onkeydown=e=>e.stopPropagation();
    phone.addEventListener('change',dismiss);
    window.addEventListener('hashchange',dismiss,true);
    picker.setAttribute('aria-expanded','true');
    document.body.appendChild(sheet);
    sheet.appendChild(rail);
    sheet.showModal();
  });
  window.toTop = () => `<button type="button" class="wall-top">${icon('next')} Back to top</button>`;
  document.addEventListener('click',ev=>{
    if(ev.target.closest('.wall-top')){
      main.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  });
  window.posterDeck = entries => `<div class="deck">${entries.map(poster).join('')}</div>`;

  function poster(e) {
    const length = e.thought.length;
    const size = length <= 17 && e.id === 'confirmation' ? 'opening' :
      length < 16 ? 'brief' : length < 19 ? 'short' : length < 28 ? 'medium' : length < 40 ? 'long' : 'longest';
    return `<article class="print-card"><a class="broadside" href="${pathFor(e)}" aria-describedby="desc-${e.id}">
      <div class="impression" data-ink="${posterInk(e)}">
        ${img(e.plate,e.art,'thumbnail')}
        <div class="quote">
          <h2 class="${size}">${e.thought}</h2>
          <b>${e.name}</b>
          <p class="caption" id="desc-${e.id}">${escapeText(e.idea)}</p>
          <p class="caption concise">${escapeText(e.line)}</p>
        </div>
      </div>
      <span class="print-mark"><i>Nº ${String(wall.indexOf(e)+1).padStart(2,'0')}</i> ${familyLabel(e.family)}</span>
    </a>
    ${printButton(e)}</article>`;
  }

  function example(e) {
    const [title,story,alt] = e.cases[0];
    return `<a class="vignette" href="${pathFor(e)}/case-1">
      <div class="example-print">${img(e.spots[0],alt,'thumbnail')}</div>
      <div class="incident"><h2>${title}</h2>
        <p>${scenes[e.plate] || story}</p>
        <b>${e.name} ${icon('next')}</b>
      </div>
    </a>`;
  }

  function step(event){
    if(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
       !['ArrowLeft','ArrowRight'].includes(event.key))return;
    const card = event.target.closest('.deck > *');
    if(!card)return;
    const next = event.key==='ArrowRight' ? card.nextElementSibling : card.previousElementSibling;
    if(!next)return;
    event.preventDefault();
    // Follow the same action across the row when previewing prints.
    const action = event.target.closest('.view-print') ? '.view-print' : 'a,button';
    const target = next.matches('a') ? next : next.querySelector(action);
    target.focus({preventScroll:true});
    (next.clientHeight > innerHeight ? target : next).scrollIntoView({block:'nearest'});
  }

  document.addEventListener('keydown',step);

  window.paintWall = () => {
    const root = main.querySelector('.wall');
    const family = wallFamily();
    activeList = wallEntries();
    const count = activeList.length + ' examples';
    root.querySelector('.family-picker span').innerHTML=familyName(family);
    for (const link of root.querySelectorAll('.wall-topics a')) {
      link.setAttribute('aria-current', String(link.dataset.group === family));
    }
    const deck = root.querySelector('.deck');
    // Prepare the entire quiz offscreen, then give the entrance and motion
    // observers one update. Native lazy loading keeps distant art off the wire.
    const template = document.createElement('template');
    template.innerHTML = activeList.map(example).join('');
    window.spotIt.paint(root,template.content);
    deck.replaceChildren(template.content);
    root.querySelector('.wall-announcement').textContent =
      (byGroup[family]?.family || 'All ideas') + ', ' + count;
  };
})();
