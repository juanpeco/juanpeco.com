(function(){
  var API = window.RANK_API || '', demo = !API;
  var q = function(i){ return document.getElementById(i); };
  var T = [['g','Crack supremo'],['p','Máquina exportadora'],['b','Promesa del comercio']];
  var EJ = { CI1:[['Contenedor7',1120,214],['SinArancel',920,190],['LaAduanera',790,251],['PaletaPro',590,233],['Estiba',450,301]],
             VIS:[['Curiosa',920,205,'IES de ejemplo'],['Especias',750,260,'Colegio Demo'],['Muelle4',590,240],['Aduanero',420,330]],
             CI2:[['Incoterminator',1120,192],['ReinaDelDUA',1120,228],['FleteTurbo',920,177],['CapitánFOB',790,245],['PimentónPower',520,301]] };
  var NOMBRE = {CI1:'1.º CI',CI2:'2.º CI',VIS:'Otros centros'}, pedido = new URLSearchParams(location.search).get('clase');
  var clase = NOMBRE[pedido] ? pedido : 'CI1', vista = 'A', clave = '', datos = null, reloj = 0, visto = '', total = 0, estoy = false;
  function guarda(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); }
  function t(s){ return Math.floor(s/60)+':'+('0'+s%60).slice(-2); }
  function pt(d){ return d.intentos ? ' · '+d.intentos+'.ª partida' : ''; }
  function de(d){ return d.centro ? '<small style="display:block;opacity:.75">'+esc(d.centro)+'</small>' : ''; }
  function quita(d){ return clave ? '<button type="button" class="x" data-id="'+d.id+'">Borrar</button>' : ''; }
  function pinta(){
    var v = q('v'); if(!datos){ v.innerHTML = ''; visto = ''; return; }
    var sello = JSON.stringify([clase,vista,!!clave,datos,total,estoy]); if(sello===visto) return; visto = sello;
    var o = datos, h = '';
    if(!o.length) h = '<p class="m">Todavía no hay nadie en esta lista. Sé la primera persona en entrar.</p>';
    else if(vista==='A'){
      h = '<h2>El podio</h2><div class="podio">'+[1,0,2].map(function(k){ var d = o[k], c = T[k]; if(!d) return '<div></div>'; return '<div class="col '+c[0]+'"><div class="medal">'+(k+1)+'</div><p class="n">'+esc(d.apodo)+(d.yo?' (tú)':'')+de(d)+'</p><div class="t">'+c[1]+'</div><div class="peana">'+d.puntos+'<br><small style="color:inherit">'+t(d.segundos)+pt(d)+'</small><br>'+quita(d)+'</div></div>'; }).join('')+'</div><ol>'+o.slice(3).map(function(d,i){ return '<li class="'+(d.yo?'yo':'')+'"><span class="r">'+(i+4)+'</span><span class="n">'+esc(d.apodo)+de(d)+'</span><span class="s">'+d.puntos+'<small>'+t(d.segundos)+pt(d)+'</small></span>'+quita(d)+'</li>'; }).join('')+'</ol>';
    } else {
      h = '<p class="cod"><b>'+NOMBRE[clase]+'</b><span class="m">'+total+(total===1?' participante':' participantes')+'</span></p>'+o.slice(0,3).map(function(d,i){ return '<div class="top '+T[i][0]+'"><div class="medal">'+(i+1)+'</div><div class="tx"><span class="t">'+T[i][1]+'</span><br><span class="n">'+esc(d.apodo)+'</span>'+de(d)+'</div><span class="s">'+d.puntos+'<br><small>'+t(d.segundos)+pt(d)+'</small></span>'+quita(d)+'</div>'; }).join('')+'<div class="chips">'+o.slice(3).map(function(d,i){ return '<span>'+(i+4)+'. '+esc(d.apodo)+(d.centro?' ('+esc(d.centro)+')':'')+' · '+d.puntos+' '+quita(d)+'</span>'; }).join('')+'</div>';
    }
    if(total>o.length) h += '<p class="m">Se muestran los '+o.length+' primeros.'+(estoy && !o.some(function(d){ return d.yo; }) ? ' Tú todavía no estás entre ellos.' : '')+'</p>';
    v.innerHTML = h; q('mio').hidden = demo || !estoy;
  }
  function pide(ruta, extra){
    if(demo){ datos = EJ[clase].map(function(x){ return {apodo:x[0],puntos:x[1],segundos:x[2],centro:x[3]||''}; }); total = datos.length; pinta(); return; }
    var cuerpo = Object.assign({ clase:clase, clave:clave, dispositivo:guarda('viaje-disp') }, extra||{});
    var pedida = clase;
    fetch(API+ruta,{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(cuerpo) })
      .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(j.error); return j; }); })
      .then(function(j){ if(pedida!==clase) return; datos = j.lista; total = j.total; estoy = j.estoy; q('av').textContent = ''; pinta(); })
      .catch(function(e){ datos = null; pinta(); clearInterval(reloj); q('av').textContent = e.message==='Failed to fetch' ? 'Sin conexión con el ranking.' : e.message; });
  }
  /* solo la vista de proyectar se refresca sola */
  function abre(){ clearInterval(reloj); pide('/ranking'); if(!demo) reloj = setInterval(function(){ if(vista==='C' && !document.hidden) pide('/ranking'); }, 15000); }
  function marca(id,attr,val){ q(id).querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset[attr]===val); }); }
  q('clases').onclick = function(e){ if(!e.target.dataset.c) return; clase = e.target.dataset.c; marca('clases','c',clase); datos = null; pinta(); abre(); };
  q('vistas').onclick = function(e){ if(!e.target.dataset.v) return; vista = e.target.dataset.v; marca('vistas','v',vista); pinta(); };
  q('pf').onsubmit = function(e){ e.preventDefault(); clave = q('clave').value; q('todo').hidden = !clave; abre(); };
  q('todo').onclick = function(){ if(confirm('¿Borrar todas las entradas de esta lista? No se puede deshacer.')) pide('/borrar',{todo:true}); };
  q('mio').onclick = function(){ if(confirm('¿Borrar tu entrada del ranking?')){ guarda('viaje-dentro',''); guarda('viaje-quien','{}'); pide('/borrar',{clave:''}); } };
  q('v').onclick = function(e){ var id = e.target.dataset.id; if(id && confirm('¿Borrar este apodo?')) pide('/borrar',{id:+id}); };
  marca('clases','c',clase); q('demo').hidden = !demo; q('pd').hidden = demo;
  abre();
})();
