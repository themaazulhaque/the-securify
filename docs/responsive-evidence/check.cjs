const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const sizes=[[320,568],[344,882],[360,800],[375,667],[390,844],[414,896],[430,932],[431,932],[480,800],[600,900],[601,960],[667,375],[720,300],[768,1024],[820,420],[821,420],[844,390],[900,700],[1024,768],[1025,768],[1120,720],[1121,720],[1280,800],[1366,768],[1440,900],[1920,1080],[2560,1440],[3008,1269],[3840,1600]];
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const pathname=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);
 const file=path.resolve('.'+pathname);
 if(!file.startsWith(process.cwd()+path.sep)) return res.writeHead(403).end();
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
 fs.readFile(file,(err,body)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(body));
});
async function run(){
 const {chromium,firefox,webkit}=require(process.env.PW_MODULE || 'playwright');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const report={};
 const engines={chromium,firefox,webkit};
 if(process.env.PW_EDGE) engines.edge=chromium;
 for(const [name,type] of Object.entries(engines)){
  if(process.env.PW_ENGINE&&name!==process.env.PW_ENGINE) continue;
  let browser;
  try {browser=await type.launch(name==='edge'?{executablePath:process.env.PW_EDGE}:{});}
  catch(e){report[name]={unavailable:e.message.split('\n')[0]}; continue;}
  const result=report[name]={version:browser.version(),layouts:0,issues:[],checks:[]};
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  page.setDefaultNavigationTimeout(15000);
  await page.route('https://www.google.com/maps/embed?**', route=>route.fulfill({body:'Map embed fixture'}));
  page.on('console',message=>{if(message.type()==='error') result.issues.push(message.text());});
  page.on('pageerror',e=>result.issues.push(e.message));
  page.on('request',request=>{
   if(request.resourceType()==='media'||/hero-globe|\.mp4(?:$|\?)/i.test(request.url())) result.issues.push('Unexpected video request '+request.url());
  });
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400) result.issues.push(r.status()+' '+r.url());});
  try {
   for(const route of ['index','services']){
    await page.goto(base+'/'+route+'.html');
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('video').count(),0);
    assert.equal(await page.locator('.site-frame > header, .site-frame > main, .site-frame > footer').count(),3);
    const favicon = await page.locator('link[rel="icon"]').first().getAttribute('href');
    assert.equal(favicon,'favicon.svg');
    assert.ok((await page.request.get(new URL(favicon, page.url()).href)).ok());
    assert.equal(await page.locator('.site-header .brand-logo').getAttribute('src'),'navbar-logo-fixed.svg');
    assert.equal(await page.locator('.site-footer .brand-logo').getAttribute('src'),'footer-logo.svg');
    assert.equal(await page.locator('#about h2').textContent(),'Nida Hasnain');
    assert.equal(await page.locator('#about .focus-tags li').count(),8);
    assert.equal(await page.locator('#about .founder-meta a').getAttribute('href'),'https://www.linkedin.com/in/nida-hasnain-015615a8/');
    assert.equal(await page.locator('#contact .contact-location').count(),0);
    assert.equal(await page.locator('.footer-address-note a').textContent(),'J-76 abul fazal, okhla jamia nagar');
    if(route==='index'){
     assert.equal(await page.locator('#review-list .review-card').count(),3);
     assert.equal(await page.locator('#review-modal').isVisible(),false);
     assert.equal(await page.locator('[data-review-open]').textContent(),'Write a Review');
    }
    assert.ok(await page.locator('.footer-email-icon').evaluate(icon=>getComputedStyle(icon).fill==='none'&&getComputedStyle(icon).stroke!=='none'));
    assert.equal(await page.locator('.linkedin-icon').count(),3);
    await page.evaluate(async()=>{
     await Promise.all([...document.images].filter(image=>image.hasAttribute('src')).map(image=>{
      image.loading='eager';
      return image.decode();
     }));
    });
    const internal=await page.locator('a[href]').evaluateAll(links=>[...new Set(links.map(a=>a.href).filter(h=>h.startsWith(location.origin+'/')))]);
    for(const url of internal){
     const target=new URL(url);
     const response=await page.request.get(target.href);
     if(!response.ok()) result.issues.push('Broken internal URL '+target.pathname+target.hash);
     if(target.hash && !(await response.text()).includes('id="'+decodeURIComponent(target.hash.slice(1))+'"')) result.issues.push('Missing anchor '+target.pathname+target.hash);
    }
    for(const [width,height] of sizes){
     await page.setViewportSize({width,height});
     await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
     const defects=await page.evaluate(()=>{
      const problems=[];
      const width=document.documentElement.clientWidth;
      if(document.documentElement.scrollWidth>width) problems.push('document overflow '+[width,innerWidth,document.documentElement.scrollWidth,document.body.getBoundingClientRect().width]);
      for(const e of document.querySelectorAll('header a, main h1, main h2, main h3, main a, main button, main input, main select, main textarea, main img, footer a')){
       const r=e.getBoundingClientRect();
       if(!r.width||!r.height) continue;
       if(r.left < -1||r.right>width+1||e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).display!=='inline'&&!e.matches('input,textarea,select')) problems.push('clipped '+(e.id||e.className||e.tagName));
       if(e.matches('img')&&e.complete&&!e.naturalWidth) problems.push('broken image '+e.getAttribute('src'));
      }
      for(const group of document.querySelectorAll('.hero-actions,.review-card-top,.founder-meta,.footer-grid,.form-grid')){
       const bounds=[...group.children].map(child=>child.getBoundingClientRect());
       if(bounds.some((a,i)=>bounds.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2))) problems.push('overlap '+group.className);
      }
      const card=document.querySelector('.review-person');
      if(card&&card.clientWidth<60) problems.push('compressed review name '+card.clientWidth);
      const nav=document.querySelector('.nav'), header=document.querySelector('.site-header');
      if(getComputedStyle(nav).display==='flex'&&nav.getBoundingClientRect().bottom>header.getBoundingClientRect().bottom+1) problems.push('nav exceeds header');
      return [...new Set(problems)];
     });
     result.layouts++;
     if(defects.length) result.issues.push({route,width,height,defects});
    }
   }
   result.checks.push('both routes, frame containment, new branding, founder profile, contact icons, unique footer address, all image decodes, same-site links, anchors and zero hero media requests');
   const primaryDestinations={
    index:[['Home','index','#top'],['Services','services',''],['Founder','index','#about'],['Reviews','index','#reviews'],['FAQ','index','#faq-preview'],['Contact','index','#contact'],['Book a call','index','#contact']],
    services:[['Home','index',''],['Services','services','#top'],['Founder','services','#about'],['Reviews','index','#reviews'],['FAQ','services','#faq'],['Contact','services','#contact'],['Book a call','services','#contact']]
   };
   for(const [width,height] of [[1440,900],[390,844]]){
    await page.setViewportSize({width,height});
    for(const [route,destinations] of Object.entries(primaryDestinations)){
     for(const [label,destination,hash] of destinations){
      await page.goto(base+'/'+route+'.html');
      if(width<821) await page.locator('.menu-toggle').click();
      await page.locator('#site-nav').getByRole('link',{name:label,exact:true}).click();
      await page.waitForURL(base+'/'+destination+'.html'+hash);
      if(hash&&hash!=='#top'){
       await page.waitForFunction(id=>{
        const target=document.getElementById(id);
        const top=target.getBoundingClientRect().top;
        const bottom=document.querySelector('.site-header').getBoundingClientRect().bottom;
        const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
        return top>=bottom-1&&top<=bottom+28+margin;
       },hash.slice(1),{timeout:5000}).catch(error=>{
        throw new Error(`${route} ${width}px ${label} anchor did not settle`, {cause:error});
       });
       const active=await page.locator('#site-nav [aria-current="location"]').textContent();
       assert.equal(active,label==='Book a call'?'Contact':label);
      } else {
       await page.waitForFunction(()=>window.scrollY<2);
      }
      assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
     }
    }
   }
   await page.goto(base+'/index.html#about');
   await page.waitForFunction(()=>{
    const top=document.querySelector('#about').getBoundingClientRect().top;
    return top>69&&top<100;
   });
   await page.locator('.menu-toggle').click();
   await page.locator('#site-nav').getByRole('link',{name:'FAQ',exact:true}).click();
   await page.waitForURL('**/index.html#faq-preview');
   await page.goBack();
   await page.waitForURL('**/index.html#about');
   await page.goForward();
   await page.waitForURL('**/index.html#faq-preview');
   result.checks.push('every primary link at desktop and mobile, direct hashes, active state, and history');

   for(const [route,width,height] of [['index',320,568],['index',720,300],['services',390,844]]){
    await page.setViewportSize({width,height});
    await page.goto(base+'/'+route+'.html');
    await page.locator('.menu-toggle').click();
    const nav=page.locator('#site-nav');
    if(await nav.evaluate(el=>el.getBoundingClientRect().bottom>innerHeight+1)) result.issues.push(route+' menu extends below '+width+'x'+height);
    await nav.locator('.nav-cta a, a.nav-cta').first().click({timeout:2500}).catch(()=>result.issues.push(route+' short menu CTA unreachable '+width+'x'+height));
    if(await nav.isVisible()) await page.keyboard.press('Escape');
    await page.waitForFunction(()=>location.hash==='#contact');
    const anchor=await page.locator('#contact').boundingBox();
    const header=await page.locator('.site-header').boundingBox();
    assert.ok(anchor.y>=header.height-1, 'The fixed header covers the contact anchor');
    await page.locator('.faq-question').first().click();
    assert.equal(await page.locator('.faq-question').first().getAttribute('aria-expanded'),'true');
    await page.locator('#contact-form button[type=submit]').click();
    assert.ok(await page.locator('#contact-form [aria-invalid=true]').count());
    result.checks.push(route+' '+width+'x'+height+' navigation, FAQ and contact validation');
   }
   await page.setViewportSize({width:320,height:430});
   await page.goto(base+'/index.html');
   await page.locator('[data-review-open]').click();
   const panel=page.locator('.review-modal-panel');
   const rect=await panel.boundingBox();
   if(rect.y<0||rect.y+rect.height>431) result.issues.push('review dialog exceeds short viewport');
   await page.keyboard.press('Shift+Tab');
   assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Close review form');
   await page.locator('#review-submit').click();
   assert.ok(await page.locator('#review-name[aria-invalid=true]').count());
   await page.keyboard.press('Escape');
   assert.ok(await page.locator('[data-review-open]').evaluate(el=>el===document.activeElement));
   result.checks.push('review dialog, invalid submission and focus restoration');
   const email=page.locator('.dock-email'), dock=page.locator('.contact-dock');
   await email.evaluate(el=>el.addEventListener('click',e=>{e.preventDefault();window.dockClicks=(window.dockClicks||0)+1;}));
   await email.click();
   if(await page.evaluate(()=>window.dockClicks)!==1) result.issues.push('mouse click never reaches contact link');
   const old=await dock.boundingBox(), b=await email.boundingBox();
   await page.mouse.move(b.x+b.width/2,b.y+b.height/2);
   await page.mouse.down();
   await page.mouse.move(95,180,{steps:8});
   await page.mouse.up();
   await page.waitForFunction(()=>localStorage.getItem('thesecurify-contact-dock-position-v1'));
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('thesecurify-contact-dock-position-v1')));
   const moved=await dock.boundingBox();
   assert.ok(Math.abs(old.x-moved.x)>40);
   await page.reload();
   await page.waitForFunction(()=>document.querySelector('.contact-dock').style.inset.includes('px'));
   const restored=await dock.boundingBox();
   assert.ok(Math.abs(restored.x-saved.left)<=2, JSON.stringify({old,moved,saved,restored}));
   assert.equal(await page.evaluate(()=>window.dockClicks),undefined);
   await page.setViewportSize({width:667,height:300});
   await page.waitForFunction(()=>document.querySelector('.contact-dock').getBoundingClientRect().bottom<=innerHeight);
   await page.setViewportSize({width:320,height:430});
   assert.ok(await dock.evaluate(el=>{const r=el.getBoundingClientRect();return r.right<=innerWidth&&r.bottom<=innerHeight;}));
   result.checks.push('dock pointer drag, reload and orientation resize');

   await page.locator('[data-review-open]').click();
   await page.locator('#review-name').fill('Responsive QA');
   await page.locator('#review-email').fill('qa@example.com');
   await page.locator('#review-description').fill('A local review for responsive regression testing.');
   await page.locator('#review-photo').setInputFiles({name:'broken.png',mimeType:'image/png',buffer:Buffer.from([137,80,78,71,13,10,26,10])});
   await page.waitForFunction(()=>document.querySelector('#review-photo').getAttribute('aria-invalid')==='true');
   await page.locator('#review-photo').setInputFiles('assets/images/founder-nida-hasnain.jpg');
   await page.locator('#review-photo-image').waitFor();
   await page.locator('#review-photo-remove').click();
   await page.locator('#review-photo-preview').waitFor({state:'hidden'});
   await page.locator('#review-photo').setInputFiles('assets/images/review-alex.webp');
   await page.locator('#review-photo-image').waitFor();
   await page.locator('#review-submit').click();
   await page.waitForFunction(()=>document.querySelector('#review-status').textContent.includes('Saved in this browser'));
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('thesecurify-reviews-v1'))[0].status),'pending');
   assert.equal(await page.getByText('qa@example.com').count(),0);
   result.checks.push('corrupt upload rejected, photo preview and removal, local pending submission and masked email');


   for(const route of ['index','services']){
    for(const [width,height] of [[320,568],[768,1024],[1440,900]]){
     await page.setViewportSize({width,height});
     await page.goto(base+'/'+route+'.html');
     const map=page.locator('#footer-map iframe');
     await map.scrollIntoViewIfNeeded();
     assert.equal(await map.getAttribute('loading'),'lazy');
     assert.match(await map.getAttribute('title'),/J-76 abul fazal/);
     assert.match(await map.getAttribute('src'),/\/maps\/embed\?.*28\.563605,77\.288590/);
     assert.ok(await map.evaluate(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth));
     const address=page.locator('.footer-address-note a');
     assert.match(await address.getAttribute('href'),/^https:\/\/www\.bing\.com\/maps\/search/);
     assert.equal(await address.getAttribute('target'),'_blank');
     assert.match(await page.locator('.footer-map-link').getAttribute('href'),/query=28\.563605%2C77\.288590/);
    }
   }
   result.checks.push('real map configuration, exact address links, accessible lazy iframe and responsive sizing');

   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.setViewportSize({width:390,height:844});
   await page.goto(base+'/index.html');
   assert.equal(await page.locator('.hero-enter').first().evaluate(el=>getComputedStyle(el).animationName),'hero-in');
   const reveal=page.locator('#contact .reveal').first();
   await reveal.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('#contact .reveal').classList.contains('is-visible'));
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.ok(await page.locator('.hero-enter').first().evaluate(el=>parseFloat(getComputedStyle(el).animationDuration)<0.01));
   result.checks.push('hero animation, reveal on scroll and reduced motion');
   await page.locator('[data-review-open]').click();
   await page.setViewportSize({width:390,height:325});
   await page.locator('#review-email-public').focus();
   await page.waitForFunction(()=>{
    const rect=document.querySelector('.review-modal-panel').getBoundingClientRect();
    return rect.top>=-1 && rect.bottom<=innerHeight+1 && innerHeight<=326;
   });
   await page.locator('#review-submit').scrollIntoViewIfNeeded();
   assert.ok(await page.locator('#review-submit').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
   await page.keyboard.press('Escape');
   result.checks.push('review dialog remains usable after a short visual viewport resize');
  } catch(e){result.issues.push(e.message);}
  if(name==='chromium'||name==='webkit'){
   const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   try {
    const phone=await touch.newPage();
    await phone.goto(base+'/index.html');
    await phone.locator('.menu-toggle').tap();
    assert.equal(await phone.locator('.menu-toggle').getAttribute('aria-expanded'),'true');
    await phone.locator('.menu-toggle').tap();
    const link=phone.locator('.dock-email');
    await link.evaluate(el=>el.addEventListener('click',e=>{e.preventDefault();window.taps=(window.taps||0)+1;}));
    await link.tap();
    assert.equal(await phone.evaluate(()=>window.taps),1);
    if(name==='chromium'){
     const cdp=await touch.newCDPSession(phone), rect=await link.boundingBox();
     const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
     await send('touchStart',[{x:rect.x+22,y:rect.y+22}]);
     await send('touchMove',[{x:200,y:550}]);
     await send('touchMove',[{x:130,y:400}]);
     await send('touchEnd',[]);
     await phone.waitForFunction(()=>localStorage.getItem('thesecurify-contact-dock-position-v1'));
     assert.equal(await phone.evaluate(()=>window.taps),1);
     result.checks.push('touch drag without triggering contact action');
    }
    result.checks.push('mobile touch menu and contact tap');
   } catch(e){result.issues.push(e.message);}
   finally{await touch.close();}
  }
  if(process.argv.includes('--screenshots')&&name==='chromium'){
   await page.evaluate(()=>localStorage.clear());
   for(const [route,width,height,label] of [['index',1440,900,'desktop'],['index',390,844,'mobile'],['services',1440,900,'desktop'],['services',390,844,'mobile']]){
    await page.setViewportSize({width,height});
    await page.goto(base+'/'+route+'.html');
    await page.evaluate(async()=>{ await document.fonts.ready; await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{});})); });
    await page.screenshot({path:'docs/responsive-evidence/'+route+'-'+label+'.png',fullPage:true});
   }
   await page.goto(base+'/index.html');
   await page.locator('[data-review-open]').click();
   await page.screenshot({path:'docs/responsive-evidence/review-mobile.png'});
  }
  await browser.close();
 }
 console.log(JSON.stringify(report,null,2));
 if(process.argv.includes('--screenshots')) fs.writeFileSync('docs/responsive-evidence/results.json',JSON.stringify(report,null,2)+'\n');
 if(process.argv.includes('--editorial-report')) fs.writeFileSync('docs/editorial-evidence/results.json',JSON.stringify(report,null,2)+'\n');
 if(Object.values(report).some(result=>result.issues?.length)) process.exitCode=1;
}
if(process.argv.includes('--serve')) {
 server.listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'));
} else {
 run().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
}
