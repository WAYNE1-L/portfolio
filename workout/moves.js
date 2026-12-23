/* How to do an exercise: a figure that does it and three short lines, for the exercises in data.js. The others have the muscles and the steps in lib.js. The figure, its moves and the lines are in moves/ and load only when they are needed. */
IC.pause = '<path d="M9 6.5v11M15 6.5v11" stroke-width="3.2"/>';
let moveFig = null, moveWords = null, moveStill = calm.matches;   // moveFig: null not loaded yet, false: this phone can't draw it
const moveIn = n => DATA.ex.some(e => e.n === n);                 // exercises you added yourself have no figure
const moveOn = n => { const f = fact(EX(n)); return {main:[f.p], also:f.h}; };   // what lights up is what the page says it trains
const moveB = n => moveFig !== false && moveIn(n) ? `<move-fig data-n="${esc(n)}" role="group" aria-label="${esc(tx`How to do ${say(n)}`)}">${btn('moveHold', ic(moveStill ? 'play' : 'pause'), {}, 'mvp', moveStill ? tx`Play` : tx`Pause`)}${S.ui.spun ? '' : `<small>${tx`Drag sideways to see it from another side`}</small>`}</move-fig>` : '';
/* the three lines: null for an exercise that has none, 0 while they are loading */
const moveSay = n => !moveIn(n) || moveWords === false ? null : moveWords ? moveWords[n][zh() ? 1 : 0] : 0;
/* on the page of an exercise you have done, your results come first and this opens the figure */
const moveRow = n => moveFig === false || !moveIn(n) ? '' : btn('exHow', `${movePic(n)}<span class="tx"><b>${tx`How to do it`}</b><small>${tx`A moving figure and three tips`}</small></span>${ic('chev')}`, {n}, 'rw mvr');
const moveLines = () => import('./moves/words.js').then(m => { moveWords = m.W; }, () => { moveWords = false; }).then(() => { if (document.querySelector('.hw,.exh.new')) redrawLater(); });
const moveOff = () => { if (moveFig === false) return; moveFig = false; redrawLater(); };
A.moveHold = () => { moveStill = !moveStill; };
customElements.define('move-fig', class extends HTMLElement {
  async connectedCallback() {
    if (!moveFig) { try { if (!moveWords) moveLines(); const m = await import('./moves/show.js'); await sheetAn?.finished.catch(() => {}); if (moveFig === false || !this.isConnected) return; moveFig = m; } catch (e) { return moveOff(); } }   // let the page slide in first
    const n = this.dataset.n; moveFig.seat(this, {n, ...moveOn(n), still:moveStill});
  }
  disconnectedCallback() { if (moveFig) moveFig.leave(this); }
});
/* the small picture in the list of exercises */
const movePic = n => moveFig !== false && moveIn(n) ? `<move-pic data-n="${esc(n)}" aria-hidden="true"></move-pic>` : `<i class="gl">${gearIc(fact(EX(n)))}</i>`;
customElements.define('move-pic', class extends HTMLElement {
  async connectedCallback() { const m = this.m = moveFig || await import('./moves/show.js').catch(moveOff), n = this.dataset.n; if (m && moveFig !== false && this.isConnected) m.pic(this, {n, ...moveOn(n)}); }
  disconnectedCallback() { this.m?.unpic(this); }
});
/* beside the name during a workout: moving when it is new to you, else a still one. Tap it for the whole page about it */
const hasHow = n => moveIn(n) || LX.has(n);
const figB = (n, go) => { const f = fact(EX(n)), pic = moveFig !== false && moveIn(n) ? go ? `<move-fig data-n="${esc(n)}" data-mini></move-fig>` : movePic(n) : `<span class="mini">${['f','b'].map(s => bodyPic(s, '96 60 532 1330', [f.p], f.h)).join('')}</span>`; return hasHow(n) ? btn('exHow', pic + `<i>${ic(moveIn(n) && !go ? 'play' : 'chev')}</i>`, {n}, 'mvm', tx`How to do ${say(n)}`) : `<span class="mvm" aria-hidden="true">${pic}</span>`; };
addEventListener('nofig', moveOff);
addEventListener('turned', () => { if (S.ui.spun) return; S.ui.spun = 1; draw(); });
setTimeout(() => { moveLines(); import('./moves/show.js').catch(() => {}); }, 1500);   // fetched early, so the first look isn't a wait; nothing is drawn yet
