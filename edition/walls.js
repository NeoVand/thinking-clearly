// Each little story is a short telling of the first scene on the reading page.
// Keep the same punch line in the compact view, even on the narrowest screen.
;(() => {
  const scenes = {
    0: 'You want the apartment. Five tenants mention noise. The one who slept well is the one you can quote.',
    1: 'A better bike costs $140. You pay $180 to fix yours because you’ve already spent $300 on it.',
    2: 'A family of six picks an ice cream stand at random. You join the line. Now it looks like seven votes.',
    3: 'The seller asks $800. You get the camera for $650. A bargain, until you see three just like it sold for $480.',
    4: 'Twenty minutes per wall. You’ll be done by lunch. At noon you’re back at the store for more tape.',
    5: 'Ten rolls without a six. Surely you’re due one now? The die has a shorter memory than you do.',
    p0: 'After the last studio this place looks huge. The sofa fits, just as long as you never open the door.',
    p1: 'The courier promises 95% on time. You’re ready to sign. “So 5% late?” asks your partner. You pause.',
    p2: 'You remember the first handshake and the last joke. Which applicant spotted the budget error?',
    p3: 'One angry video about your new logo gets a meeting. Forty quiet requests for refunds sit unopened.',
    p4: 'You watch the recital twice to count your daughter’s turns. On the third viewing you spot the dog.',
    p5: 'A week without a complaint! Before you congratulate the team, where did the delivery questions go?',
    p6: 'One story about what a friend found in her hotel mattress and half the town seems to have bedbugs.',
    p7: 'One boy films his too-short sleeves. His family gets the coat fund. Three others sent plain forms.',
    p8: 'Every canceled train makes the paper. The ten minutes you lose daily at one signal never do.',
    p9: 'Your new scale sends weights to your phone. Two cakes later you’re scribbling on the flour bag again.',
    p10: 'You fall for the cottage as soon as you see the orchard. Even the crack above the door looks charming.',
    p11: 'Visitors miss the entrance. You design signs, so you sketch a bigger arrow. The caretaker trims the hedge.',
    p12: 'You know the piece by heart. At the audition you think about each finger and miss the first chord.',
    p13: 'After picking tiles, taps and handles, you take the oven that comes with the kitchen. Your pan won’t fit.',
    p14: 'Every bakery left on the street sells sourdough. So did the four that closed.',
    p15: 'The camp shows off portraits painted in a week. Each child had to submit three portraits just to get in.',
    p16: 'The library asks its noon visitors about opening later. Everyone still at work misses the vote.',
    p17: 'Tired runners switch from hills to flat laps. Come race day, the ones left on the hills look very fast.',
    p18: 'The café doubled sales! The chart starts the day scaffolding blocked the door. Sales are back to normal.',
    p19: 'A full inbox means the campaign worked. An empty one means customers are thinking it over. Same invoice.',
    p20: 'The heat wave brings out sidewalk tables. Lemonade sales double. You order more tables for November.',
    p21: 'You say one rainy weekend inspired your novel. An old email turns up. You’d written three chapters by then.',
    p22: 'The desk fits perfectly. You love the drawers. Then you learn your least favorite boss once owned it.',
    p23: '“You enjoy company but sometimes need a quiet evening.” So accurate! Your roommate got the same report.',
    p24: 'You say you pick cafés for the food. How often do you walk past when the window table is taken?',
    p25: 'The guide makes tide tables sound easy. So which beach will still have sand at four?',
    p26: '“We need a bigger hall because this one’s too small.” Everyone nods. How many had to stand last time?',
    p27: 'You spot every fake email on the quiz. On your way home, a text about a missed parcel gets you to tap.',
    p28: 'Only one ferry gets you to the wedding on time. The last seat sells while you compare lunch menus.',
    p29: 'A violin comes aboard. You picture a touring soloist. How many students travel with violins?',
    p30: 'You’d pay $20 to protect Grandma’s vase at a 1 in 10 risk of breakage. At 1 in 10,000? Still $20.',
    p31: 'She loves surfing. You give her a 60% chance of buying a seaside cottage and a 40% chance of buying any cottage.',
    p32: 'Your keeper has saved every penalty this season. She’s faced two.',
    p33: 'Nine neighbors give $10 each. One gives $910. Next year’s suggested gift is the average, $100.',
    p34: 'Your slowest runner becomes the beginners’ fastest. Both squads get faster on paper. Nobody ran a lap.',
    p35: 'Three of 200 wedding guests share a birthday. Any three guests on any date would have amazed you.',
    p36: 'After your worst Saturday in years, you paint the café door yellow. Sales recover. You order more paint.',
    p37: 'One of forty coworkers calls all five opening matches. By Monday everyone wants his secret.',
    p38: 'Last year your winning ticket came from the middle of the stack. This year you refuse the top one.',
    p39: 'You wiped the card without checking the backup. The wedding photos survived, so why check next time?',
    p40: 'Two raffles, both free. You pick the smaller prize because only that booth tells you the odds.',
    p41: 'The band stores every instrument in a free basement. One burst pipe could cost five years’ rent.',
    p42: 'The director loves the outdoor premiere. Three actors worry about rain. Nobody suggests a tent.',
    p43: 'You love a dawn hike, so you book the family bus for six. Half the family asks about a later bus.',
    p44: 'A Nobel winner recommends an app for learning French. You buy a year. Her prize was in physics.',
    p45: 'The caterer’s menu is beautifully designed. Somehow you’re sure dinner will arrive on time.',
    p46: 'You and the car salesman both rescue dogs. You’re nodding along to the cleaning package. What’s the price?',
    p47: 'A vendor offers a slice of peach. You feel obliged to buy a basket. Your flight leaves tomorrow.',
    p48: 'Your team gets an extra day to file. Last week you turned the warehouse team away for the same delay.',
    p49: 'The new tenor hits every high note in your solo. You remind the choir how many tenors it already has.',
    p50: 'That librarian was rude. Around the corner you see thirty children waiting and nobody else on duty.',
    p51: 'Sold out by noon? Your new pastry recipe. Half the pies left? The rain. Same recipe, same drizzle.',
    p52: 'Everyone’s on kitchen duty. You wash two spoons. By the time you get back, somebody’s scrubbed all twelve pans.',
    p53: 'The repair desk rewards quick closures. You’ve helped them close four tickets today. The printer still jams.',
    p54: 'She reads for pleasure. You start paying $1 per book. When the money stops, she asks why she should read.',
    p55: 'The builder knows the windows take eight weeks. To win the contract he promises the kitchen in six.',
    p56: 'You scoff at a pillow maker’s claim to improve memory. Months later you remember the study. Who paid for it?',
    p57: 'You spend Sunday making croissants heavy enough to prop a door open. The bakery could learn a thing or two.',
    p58: 'You reject three noisy flats. After signing a lease above a bar, you tell friends you love a lively street.',
    p59: 'You’d pay $20 at most for a ticket. A friend gives you one. Now an offer of $40 feels insulting.',
    p60: 'Finding $20 makes you smile. You check your pocket six times. Losing it now would ruin your day.',
    p61: 'You pass the green jacket twice. It’s the last in your size? Maybe the sleeves could be let out.',
    p62: 'You outbid seven dealers for a crate of copper. Half the weight turns out to be packing material.',
    p63: 'You bet your $60 trivia winnings on a rematch. An hour ago a $60 entry fee would’ve sounded absurd.',
    p64: 'The bookcase is free. Picking it up costs your last afternoon with your sister before she moves abroad.',
    p65: 'You’ve chosen the garden for the wedding. You still pay the hotel to hold a backup date another month.',
    p66: 'An hour comparing forty shades of white. You leave with another sample chart and no paint.',
    p67: 'Your phone holds all your tickets. The box for a souvenir comes checked. You pay for postage too.',
    p68: 'You’re happy on the lawn until you picture friends backstage with the singer. There goes your food budget.',
    p69: 'Move the picnic inside and sunshine would be your fault. Leave it out and you can blame the rain.',
    p70: 'Your photos take up a quarter of the drive. They double each year. That leaves just two years.',
    p71: 'You’d rather have two Fridays off in June than one in May. Ask again that May morning.',
    p72: 'Closing the draft of an awkward apology feels so good you’ve done it five times today.',
    p73: 'Nine dinner guests. Eight chairs. You’ve counted three times. During the movie’s big reveal, you count again.',
    p74: 'You’re 90% sure the move takes nine to eleven boxes. The kitchen alone takes twelve.',
    p75: 'The new software predicts 110 buns sold. You sell 100. Last Tuesday’s total of 102 was closer.',
    p76: 'The eight o’clock ferry always has room. Today the bridge is closed. The line reaches the bakery.',
    p77: 'You pay extra for a sunset view. First week, a photo every night. By August, the crossword wins.',
    p78: 'You expect the drummer to be shy, so you skip her turn. Sure enough, she never suggests a song.',
    p79: '“I knew they’d win.” Five minutes before kickoff you were asking the group chat whom to pick.',
    p80: 'Your brother tells the red canoe story so often you can see the paint peeling. The photo shows yellow.',
    p81: 'You catch the butler in three lies. Only your nine-year-old spots the red teapot turning blue between shots.',
    p82: 'Small popcorn is $4, large $8. You pick small. Then you spot a medium for $8 and order the large.',
    p83: 'You choose a 16¢ truffle over a 1¢ plain chocolate. Both prices drop a penny. Now you want the plain one.',
    p84: 'Six hours in line. One glorious plunge on the roller coaster. Fireworks at the exit. You buy a season pass.',
    p85: 'You tell your sister how cozy the tent was. She sends back your 2 a.m. text. “The lake is in here with us.”',
    p86: '“If I lose the singing contest, I’ll be miserable all week.” You lose. By Tuesday you’re laughing over dinner.',
    p87: 'In a blizzard you order a fur-lined coat. You’ll wear it all winter! Next week you’re sweating by the bus stop.',
    p88: 'Draw a red jelly bean and win a dollar. You pass up 1 red in 10 for 7 in 100. Look at all that red!',
    p89: 'Jo’s on-time delivery rate beats Ray’s on flat routes and on hills. Combine the routes and Ray wins. How?'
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
        ${printCorners}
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
    return `<a class="vignette" href="${pathFor(e)}">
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
