const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
const slugs=['sentinel','thermotouch','radiative-cooling-control','zeroth-law-traffic'];
for(const slug of slugs){
for(const [width,mode] of [[320,'noon'],[390,'candle'],[768,'noon'],[1440,'night'],[1920,'noon']]){
const page=await browser.newPage({viewport:{width,height:900}});
const errors=[];page.on('pageerror',error=>errors.push(String(error)));
const response=await page.goto('http://localhost:3000/projects/'+slug+'?mode='+mode,{waitUntil:'load'});
assert.equal(response.status(),200);
const study=page.locator('[data-project-study]');
await study.waitFor({state:'visible'});
await page.waitForTimeout(350);
const result=await study.evaluate(node=>{
  const container=node.parentElement, rect=node.getBoundingClientRect(), parent=container.getBoundingClientRect();
  return {width:rect.width,parentWidth:parent.width,inside:rect.left>=parent.left-2&&rect.right<=parent.right+2,overflow:node.scrollWidth>node.clientWidth+3,docOverflow:document.documentElement.scrollWidth>innerWidth+3,visibleTitles:[...document.querySelectorAll('h1')].filter(e=>e.getClientRects().length).length,mode:document.documentElement.dataset.mode,error:!!node.querySelector('p[role=status]')};
});
console.log(slug,width,mode,JSON.stringify(result),JSON.stringify(errors));
assert(result.inside&&!result.overflow&&!result.docOverflow,'Layout overflow '+slug+' '+width);
assert.equal(result.visibleTitles,1);
assert.equal(result.mode,mode);
assert.equal(result.error,false);
assert.equal(errors.length,0);
if(width===390){
 const selector={sentinel:'#reference',thermotouch:'#warm','radiative-cooling-control':'[data-city=phoenix]','zeroth-law-traffic':'#tracksBtn'}[slug];
 const control=study.locator(selector);
 await control.click();
 assert.equal(await control.getAttribute('aria-pressed'),'true');
}
await page.close();
}
}
} finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
