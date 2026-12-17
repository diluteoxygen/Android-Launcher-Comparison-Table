const {slug,esc}=require('../catalog.js')

module.exports=function guide({data,page,profile}){
 const picks=[
  ['fossify-launcher','A familiar grid','Start here if you want a calendar and a clock side by side. You can resize widgets to fit around app icons.','8.0'],
  ['vulcan','Several widgets in one spot','Stack a forecast and a calendar when both need the same space. You can also overlap widgets and lock the layout to prevent accidental moves.','8.0'],
  ['victoria-launcher','A short favorites list','Keep a few favorite apps beside a widget. Swipe in from the edge for the alphabetical app list. This works well if you prefer a list to pages of icons.','8.0'],
  ['kiss-launcher','Search and an older phone','Leave the home screen for your wallpaper and widgets. Type to find an app instead of arranging it on a grid. This pick has the lowest Android requirement of the four.','5.0']
 ]
 const cards=picks.map(([id,use,detail,min])=>{
  const l=data.find(x=>slug(x)===id)
  const listing=[l?.downloadUrl,l?.downloadUrl2].find(url=>url?.startsWith('https://f-droid.org/en/packages/'))
  if(!listing||l.archived||l.ads!=='none'||l.code!=='open'||l.widget!=='yes'||!l.sourceUrl)throw Error('Review widget guide for '+id)
  return `<article><h2>${esc(use)}</h2>${profile(l)}<p>${esc(detail)}</p><p>F-Droid build · Android ${min}+</p><a href="${esc(listing)}">F-Droid listing ↗</a><a href="${esc(l.sourceUrl)}">Source code ↗</a></article>`
 })
 page('best/open-source-widgets/','Which open-source Android launchers support widgets without ads?',
 'Try Fossify for a traditional grid, Vulcan for stacked widgets, Victoria for a list or KISS for search.',
 `<p><a href="./?compare=${picks.map(p=>p[0]).join(',')}#catalog">Compare all four side by side</a></p>
 <div class="grid">${cards.join('')}</div>
 <h2>Before you switch</h2><p>Try adding the widget you use most before rebuilding your home screen. Check that it resizes and updates as expected. A third-party widget can show its own ads even when the launcher has none.</p>
 <h2>How we picked these</h2><p>We checked the linked F-Droid descriptions for widget support and an explicit ad-free claim on 17 December 2026. Android minimums refer to the F-Droid builds listed that day. Other builds can differ. We haven’t tested these on a device.</p>
 <a href="./?code=open&amp;widget=yes&amp;ads=none#catalog">See all matching catalog entries</a>`)
}
