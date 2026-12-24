(function bendingTest(){
  'use strict';
  const $=s=>document.querySelector(s);
  const all=s=>[...document.querySelectorAll(s)];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  all('.pin').forEach(pin=>{
    pin.addEventListener('click',event=>{
      const button=$(pin.hash);
      if (!button?.hasAttribute('aria-haspopup') || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      button.click();
    });
  });

  // MTS readings in increasing order: travel (mm), load (N), time (s),
  // nominal bending stress (MPa) and estimated outer-fibre strain (%).
  function nearest(points, col, x) {
    if (x < points[0][col] || x > points[points.length-1][col]) return null;
    let lo=0, hi=points.length-1;
    while(lo+1<hi){
      const mid=(lo+hi)>>1;
      if(points[mid][col]<x) lo=mid;
      else hi=mid;
    }
    return x-points[lo][col] <= points[hi][col]-x ? points[lo]:points[hi];
  }
  const axes={
    travel:{title:'Load vs. crosshead travel', x:'Crosshead travel', unit:'mm', col:0, max:12.5, inc:.1},
    strain:{title:'Nominal stress vs. strain', x:'Estimated strain', unit:'%', col:4, max:8, inc:.05},
    time:{title:'Load vs. time', x:'Time', unit:'s', col:2, max:150, inc:1}
  };
  const names=['PLA','ABS','TPU'];
  const slider=$('#travel');
  let mode=axes.travel, zoom=false, selected=null;
  function chart(data) {
    const series=names.map(material=>{
      const points=data[material];
      const css='.'+material.toLowerCase();
      return {
        material,points,peak:points.reduce((a,b)=>a[1]>=b[1]?a:b),
        path:$('.traces '+css),dot:$('.probe '+css),
        readout:$('.readout '+css+' dd'),button:$('[data-peak="'+material+'"]')
      };
    });
    let yMax,yCol,yUnit;
    function inspect(x) {
      slider.value=x;
      x=slider.valueAsNumber;
      const shown=x.toFixed(2)+(mode.unit==='%'?'':' ')+mode.unit;
      $('#distance').value=shown;
      slider.parentElement.style.setProperty('--position',x/mode.max*100+'%');
      const spoken=[shown];
      for(const s of series){
        const point=nearest(s.points,mode.col,x);
        s.dot.hidden=!point;
        if(point) s.dot.style.bottom=point[yCol]/yMax*100+'%';
        s.readout.textContent=point?point[yCol].toFixed(2)+' '+yUnit:'—';
        s.button.classList.toggle('active',point===s.peak);
        if(!zoom||s.material==='TPU') spoken.push(s.material+' '+(point?s.readout.textContent:'no reading'));
      }
      slider.setAttribute('aria-valuetext',spoken.join(', '));
    }
    function draw() {
      const stress=mode===axes.strain;
      yMax=stress?(zoom?3.6:60):(zoom?6:90);
      yCol=stress?3:1;
      yUnit=stress?'MPa':'N';
      slider.max=mode.max;
      const label=mode.x+' ('+mode.unit+')';
      $('.chart-panel label').textContent=label;
      $('.chart-panel .chart-title').textContent=stress?'Nominal stress (MPa)':'Load (N)';
      $('.readout .meta').textContent=mode.x;
      slider.setAttribute('aria-label',label);
      $('#chart-title').textContent=mode.title;
      $('#plot-intro').textContent=stress?
        'Drag to compare the beams. With travel over 10% of the span at each peak, the small-deflection formulas give rough estimates.' :
        'Drag across the chart or use the arrow keys to compare readings. Choose a filament to jump to its peak load.';
      $('.data-note').textContent=stress?
        'I used the full rectangular section to estimate stress (Mc/I) and crosshead travel to estimate strain (6hδ/L²). These are estimates for the printed bars.':
        'Each value is the nearest measured point. A dash means that run had no reading there. Crosshead travel includes movement in the fixture and approximates midspan deflection.';
      all('.y-axis b').forEach((b,i)=>b.textContent=+(yMax*i/6).toFixed(1));
      all('.x-axis span').forEach((s,i)=>s.textContent=+(mode.max*i/5).toFixed(1));
      all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(axes[b.dataset.mode]===mode)));
      $('#focus-tpu').setAttribute('aria-pressed',String(zoom));
      $('#focus-tpu span').textContent=zoom?'Show all materials':'Zoom in on TPU';
      $('.chart-layout').classList.toggle('tpu-only',zoom);
      for(const s of series){
        if(zoom&&s.material!=='TPU') continue;
        s.path.setAttribute('d',s.points.map((pt,i)=>
          `${i?'L':'M'}${(pt[mode.col]/mode.max*1250).toFixed(2)},${(900-pt[yCol]/yMax*900).toFixed(2)}`).join(''));
      }
      if(!motion.matches) $('.traces').animate?.([{opacity:.24},{opacity:1}],{duration:310});
    }
    function pointAt(s,p){
      selected={s,p};
      if(zoom && s.material!=='TPU'){zoom=false;draw();}
      inspect(p[mode.col]);
    }
    for(const s of series) s.button.addEventListener('click',()=>pointAt(s,s.peak));
    all('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>{
      const next=axes[btn.dataset.mode];
      if(next===mode) return;
      // Keep the same measured row when changing axes.
      const reference=zoom?series[2]:series[0];
      const row=selected?.p || nearest(reference.points,mode.col,slider.valueAsNumber);
      const x=row?row[next.col]:slider.valueAsNumber/mode.max*next.max;
      mode=next;
      draw();
      inspect(x);
    }));
    $('#focus-tpu').addEventListener('click',()=>{
      zoom=!zoom;
      if(zoom){
        const s=series[2];
        selected={s,p:nearest(s.points,mode.col,slider.valueAsNumber)||s.peak};
      }
      draw();
      inspect(selected?.p[mode.col]??slider.valueAsNumber);
    });
    slider.addEventListener('input',()=>{selected=null;inspect(slider.valueAsNumber);});
    slider.addEventListener('keydown',e=>{
      const increment={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:10,PageDown:-10}[e.key];
      if(!increment) return;
      e.preventDefault();
      selected=null;
      inspect(slider.valueAsNumber+increment*mode.inc);
    });
    draw();
    inspect(5);
    $('.plot-tools').hidden=false;
    $('.chart-layout').hidden=false;
    $('.data-note').hidden=false;
    if($('#workbook').showModal) workbook(series,data.summary,pointAt);
  }

  function workbook(series,summary,pointAt) {
    const popup=$('#workbook'), open=$('#open-sheet');
    const rowInput=$('#row-number'), head=$('.data-grid thead'), body=$('.data-grid tbody');
    const meta={
      comparison:[
        ['Recorded peak (lbf)','peak',3],['Travel at peak (in)','travel',4],['Early slope (lbf/in)','slope',2],
        ['Fit R²','r2',3],['Final load (lbf)','last',3],['Final travel (in)','end',4]
      ],
      mechanics:[
        ['Peak load (N)','newtons',2],['Peak moment (N·mm)','moment',2],['Peak nominal stress (MPa)','stress',2],
        ['Early apparent E (MPa)','modulus',2],['Peak travel / span (%)','ratio',2],['Est. strain at peak (%)','strain',3]
      ]
    };
    const pageSize=10;
    let sheet='comparison',active,chosen,start;
    function headers(labels){
      head.innerHTML='<tr>'+labels.map(t=>`<th scope="col">${t}</th>`).join('')+'</tr>';
    }
    function resetScroll(){
      $('.data-grid').scrollTo(0,0);
      $('.sheet-page').scrollTo(0,0);
    }
    function showRows(index){
      const points=active.points;
      chosen=Math.min(points.length-1,Math.max(0,Math.round(index)));
      start=chosen-chosen%pageSize;
      rowInput.value=chosen+4;
      rowInput.max=points.length+3;
      $('#row-end').textContent='of '+rowInput.max;
      $('#row-back').disabled=start===0;
      $('#row-next').disabled=start+pageSize>=points.length;
      $('#sheet-status').textContent=`${sheet} · Rows ${start+4}–${Math.min(start+pageSize,points.length)+3}`;
      // Return the first two series to the workbook's inch and lbf display units.
      body.innerHTML=points.slice(start,start+pageSize).map((pt,j)=>{
        const n=start+j;
        const cells=[(pt[0]/25.4).toFixed(5),(pt[1]/4.44822161526).toFixed(4),pt[2].toFixed(3),pt[3].toFixed(3),pt[4].toFixed(4)];
        return `<tr data-index="${n}" class="${n===chosen?'chosen':''}">
          <th scope="row"><button aria-label="Plot ${sheet} row ${n+4}" data-plot="${n}">${n+4} ↗</button></th>
          ${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`;
      }).join('');
      resetScroll();
    }
    function render(name){
      sheet=name;
      all('[data-sheet]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sheet===name)));
      active=series.find(s=>s.material===name);
      $('#row-nav').hidden=!active;
      $('.data-grid').classList.toggle('raw-data',!!active);
      if(active){
        $('#sheet-hint').textContent='Choose a row to plot it. Scroll across to see nominal stress and estimated strain.';
        headers(['Row','Travel (in)','Load (lbf)','Time (s)','Stress (MPa)','Strain (%)']);
        const point=nearest(active.points,mode.col,slider.valueAsNumber);
        showRows(point?active.points.indexOf(point):slider.valueAsNumber<active.points[0][mode.col]?0:active.points.length-1);
      }else{
        const beam=name==='mechanics';
        $('#sheet-hint').textContent=beam?
          '75 × 10 × 3.75 mm bars on a 60 mm span. At peak load, all three exceeded 10% travel relative to span. Treat the stress and strain estimates with care.':
          'One bar per filament. I fit the early slope from 0.050 to 0.150 in of travel. All three runs ended under load, so the peaks alone don’t establish fracture.';
        $('#sheet-status').textContent=beam?'Beam mechanics · RB-01':'Comparison · 3 runs';
        headers(['Measurement',...names]);
        body.innerHTML=meta[sheet].map(([label,key,digits])=>`<tr><th scope="row">${label}</th>${names.map(n=>`<td>${summary[n][key].toFixed(digits)}</td>`).join('')}</tr>`).join('');
        resetScroll();
      }
    }
    all('[data-sheet]').forEach(b=>b.addEventListener('click',()=>render(b.dataset.sheet)));
    $('#row-back').addEventListener('click',()=>showRows(start-pageSize));
    $('#row-next').addEventListener('click',()=>showRows(start+pageSize));
    $('#row-peak').addEventListener('click',()=>showRows(active.points.indexOf(active.peak)));
    rowInput.addEventListener('change',()=>showRows(rowInput.value?rowInput.valueAsNumber-4:chosen));
    rowInput.addEventListener('keydown',e=>{if(e.key==='Enter') rowInput.blur();});
    body.addEventListener('click',e=>{
      const row=e.target.closest('tr[data-index]');
      if(!row) return;
      pointAt(active,active.points[Number(row.dataset.index)]);
      popup.close();
      slider.focus({preventScroll:true});
      $('.plot-tools').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
    });
    open.hidden=false;
    open.addEventListener('click',()=>{
      popup.showModal();
      render(sheet);
    });
    $('#workbook .round').addEventListener('click',()=>popup.close());
    popup.addEventListener('click',e=>{if(e.target===popup) popup.close();});
    window.addEventListener('pagehide',()=>{if(popup.open)popup.close();});
  }
  fetch('assets/data/emch-213.json?v=2')
    .then(r=>{if(!r.ok) throw new Error('Test readings unavailable');return r.json();})
    .then(chart)
    .catch(()=>{
      $('#plot-intro').textContent='The interactive curves could not load. Download the workbook or use the peak load and initial slope table below.';
    });
})();
