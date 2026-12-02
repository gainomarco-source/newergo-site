// Comune alle pagine interne: schede e video che partono solo quando si vedono.
function tabset(root,show){var t=[].slice.call(root.querySelectorAll('[role=tab]'));
  function go(i,f){t.forEach(function(b,j){b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});if(f)t[i].focus();show(i)}
  t.forEach(function(b,i){b.addEventListener('click',function(){go(i)});b.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();go((i+k+t.length)%t.length,true)}})});go(0)}
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var o=new IntersectionObserver(function(x){x.forEach(function(e){if(e.isIntersecting){var p=e.target.play();if(p)p.catch(function(){})}else e.target.pause()})},{threshold:.15});
  document.querySelectorAll('[data-film]').forEach(function(v){o.observe(v)});
})();
