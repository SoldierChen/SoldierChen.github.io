(() => {
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const menu = one('#menu'), ribbon = one('#links'), mode = one('#mode');
  const setMenu = open => {
    menu.setAttribute('aria-expanded', String(open));
    ribbon.classList.toggle('open', open);
  };
  menu.onclick = () => setMenu(!ribbon.classList.contains('open'));
  document.addEventListener('click', e => { if(!menu.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') setMenu(false); });
  function setTheme(dark) {
    document.documentElement.classList.toggle('night', dark);
    mode.setAttribute('aria-pressed', String(dark));
    mode.firstElementChild.className = dark ? 'fa-regular fa-sun' : 'fa-regular fa-moon';
  }
  try {setTheme(localStorage.getItem('clab-dark') === 'true');} catch {}
  mode.onclick = () => {
    const dark = !document.documentElement.classList.contains('night');
    setTheme(dark);
    try {localStorage.setItem('clab-dark', String(dark));} catch {}
  };
  const navLinks = all('#links a');
  function highlight() {
    one('.mast').classList.toggle('scrolled',window.scrollY>12);
    let url = location.pathname;
    const research = one('#research');
    if (url === '/' && research && research.getBoundingClientRect().top < 160) url = '/#research';
    navLinks.forEach(a => {
      if (a.getAttribute('href') === url) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
  }
  highlight();
  window.addEventListener('scroll',highlight,{passive:true});
  const filter = one('.topic-filter');
  if(filter) {
    const choices = all('[data-topic]'), entries = all('[data-topics]');
    const more = one('#more-papers');
    let topic='all', expanded=false;
    const matches = (item, key) => key==='all' || item.dataset.topics.trim().split(/\s+/).includes(key);
    function show() {
      choices.forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.topic===topic)));
      let count=0;
      entries.forEach(item=>{
        const match=matches(item,topic);
        if(match) count++;
        const row = item.closest('li') || item;
        row.hidden= !match || (more && !expanded && topic==='all' && count>3);
      });
      if (more) {
        more.hidden=topic!=='all'||count<=3;
        more.textContent=expanded ? 'Show fewer papers ↑' : 'Show all '+count+' papers ↓';
        more.setAttribute('aria-expanded',String(expanded));
      }
      all('ol.bibliography').forEach(list=>{
        list.hidden=!list.querySelector('li:not([hidden])');
        if(list.previousElementSibling?.matches('h2')) list.previousElementSibling.hidden=list.hidden;
      });
    }
    choices.forEach(button=>{
      const counter=document.createElement('span');
      counter.textContent=entries.filter(item=>matches(item,button.dataset.topic)).length;
      button.append(' ',counter);
      button.onclick=()=>{topic=button.dataset.topic;expanded=false;show();};
    });
    if(more) more.onclick=()=>{expanded=!expanded;show();if(!expanded)one('#research').scrollIntoView();};
    filter.hidden=false;
    show();
    if(!more) window.addEventListener('hashchange',()=>{
      const target=document.getElementById(location.hash.slice(1));
      if(target?.closest('li[hidden]')) {topic='all';show();target.scrollIntoView();}
    });
  }
  const zoom=one('#zoom');
  if(zoom && zoom.showModal) {
    all('.diagram').forEach(link=>link.onclick=(event)=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey)return;
      event.preventDefault();
      one('#zoom img').src=link.dataset.figure;
      one('#fig-label').textContent=link.dataset.caption;
      one('#zoom a').href=link.href;
      zoom.showModal();
    });
    zoom.onclick=e=>{if(e.target===zoom)zoom.close();};
  }
})();
