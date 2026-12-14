// Redirect previously shared section links to their standard page anchors.
const previous = new URL(location.href);
if(previous.searchParams.has('present')){
  const section = previous.searchParams.get('section');
  const requested = section==='introduction' ? document.getElementById('top') :
    [...document.querySelectorAll('main#top>section[id]')].find(node=>node.id===section);
  previous.searchParams.delete('present');
  previous.searchParams.delete('section');
  if(requested)previous.hash=requested.id;
  history.replaceState(null,'',previous);
  if(requested)requestAnimationFrame(()=>requested.scrollIntoView({block:'start',behavior:'instant'}));
}
