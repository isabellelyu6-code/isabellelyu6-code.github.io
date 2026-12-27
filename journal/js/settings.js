/* ---------- settings ---------- */
function renderSettings(){
  if(!S.stab){try{S.stab=localStorage.getItem('lyra-jstab')||'look'}catch(e){S.stab='look'}}
  const where={supa:'加密后保存在云端（Supabase）：任何浏览器、任何设备登录这个账号都能看到。云端只存加密后的内容。',cloud:'加密后保存在你 Claude 账户里这个页面的私人数据库中：换手机、换电脑打开这个页面登录就能看到。',local:'加密后保存在这个浏览器里（IndexedDB），只在这台设备上。清除浏览器数据会丢失，请定期导出备份。',memory:'这个浏览器不能保存，关闭页面就会丢失。请马上导出备份。'}[S.mode];
  const todo=S.entries.filter(e=>!e.ai).length;
  return banner()+`<section class="section"><p style="margin:0 0 10px"><a href="${esc(HOME_URL)}" style="color:var(--acc)">← Lyra</a></p><h2 class="disp">设置</h2>
  <div class="stabs" role="tablist"><button data-stab="look" role="tab" aria-selected="${S.stab==='look'}">外观</button><button data-stab="nb" role="tab" aria-selected="${S.stab==='nb'}">分区</button><button data-stab="data" role="tab" aria-selected="${S.stab==='data'}">数据</button><button data-stab="acct" role="tab" aria-selected="${S.stab==='acct'}">账号</button></div>
  <div class="stab" data-p="look" ${S.stab==='look'?'':'hidden'}>
  <h3>版式</h3><div class="laypick"><button data-jlay="tl" aria-pressed="${(S.settings.listLay||'tl')==='tl'}"><svg viewBox="0 0 60 42"><line x1="9" y1="4" x2="9" y2="38" stroke="currentColor" opacity=".4"/><circle cx="9" cy="8" r="2.5" fill="currentColor" opacity=".8"/><rect x="15" y="6" width="36" height="3" rx="2" fill="currentColor" opacity="0.7"/><rect x="15" y="11" width="28" height="2" rx="2" fill="currentColor" opacity="0.4"/><circle cx="9" cy="20" r="2.5" fill="currentColor" opacity=".8"/><rect x="15" y="18" width="36" height="3" rx="2" fill="currentColor" opacity="0.7"/><rect x="15" y="23" width="28" height="2" rx="2" fill="currentColor" opacity="0.4"/><circle cx="9" cy="32" r="2.5" fill="currentColor" opacity=".8"/><rect x="15" y="30" width="36" height="3" rx="2" fill="currentColor" opacity="0.7"/><rect x="15" y="35" width="28" height="2" rx="2" fill="currentColor" opacity="0.4"/></svg>时间线</button><button data-jlay="cards" aria-pressed="${(S.settings.listLay||'tl')==='cards'}"><svg viewBox="0 0 60 42"><rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" opacity="0.6"/><rect x="4" y="22" width="16" height="16" rx="3" fill="currentColor" opacity="0.35"/><rect x="22" y="4" width="16" height="16" rx="3" fill="currentColor" opacity="0.35"/><rect x="22" y="22" width="16" height="16" rx="3" fill="currentColor" opacity="0.6"/><rect x="40" y="4" width="16" height="16" rx="3" fill="currentColor" opacity="0.6"/><rect x="40" y="22" width="16" height="16" rx="3" fill="currentColor" opacity="0.35"/></svg>卡片</button><button data-jlay="compact" aria-pressed="${(S.settings.listLay||'tl')==='compact'}"><svg viewBox="0 0 60 42"><rect x="4" y="5" width="8" height="3" rx="2" fill="currentColor" opacity="0.8"/><rect x="15" y="5" width="40" height="3" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="12" width="8" height="3" rx="2" fill="currentColor" opacity="0.8"/><rect x="15" y="12" width="40" height="3" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="19" width="8" height="3" rx="2" fill="currentColor" opacity="0.8"/><rect x="15" y="19" width="40" height="3" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="26" width="8" height="3" rx="2" fill="currentColor" opacity="0.8"/><rect x="15" y="26" width="40" height="3" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="33" width="8" height="3" rx="2" fill="currentColor" opacity="0.8"/><rect x="15" y="33" width="40" height="3" rx="2" fill="currentColor" opacity="0.45"/></svg>紧凑</button></div>
  <h3>字体</h3>
  <p style="margin:8px 0 4px">正文</p>${fontChips((HUBST&&HUBST.bodyFont)||'sans',BODY_FONTS,'data-bf','今天')}
  <p style="margin:8px 0 4px">标题</p>${fontChips((HUBST&&HUBST.headFont)||'serif',HEAD_FONTS,'data-hfont','日记')}
  <p style="margin:8px 0 4px">大小</p><div class="chips wrapc">${[['s','小'],['m','中'],['l','大']].map(([k,n])=>`<button class="chip" data-fsz="${k}" aria-pressed="${((HUBST&&HUBST.size)||'m')===k}">${n}</button>`).join('')}</div>
  </div>
  <div class="stab" data-p="nb" ${S.stab==='nb'?'':'hidden'}>
  <h3>分区</h3><div class="nblist">${(()=>{const c=nbCounts();return nbTree().map(n=>`<div class="nbline${nbPar(n)?' kid':''}" style="--c:${esc(n.color)}"><button class="nbm" data-nbedit="${esc(n.id)}"><span class="ico">${nbIco(n)}</span><span class="nm">${esc(n.name)}</span><em>${c[n.id]||0}</em></button><button class="ib" data-nbup="${esc(n.id)}" ${nbSibs(n)[0]===n?'disabled':''} aria-label="上移">↑</button></div>`).join('')})()}</div>
  <button class="btn line" data-act="newnb" style="margin-top:12px">+ 新建分区</button>${nbById('grp-travel')?'':'<button class="btn line" data-act="mktravel" style="margin:12px 0 0 8px">+ 旅游大分区</button>'}
  <h3>连续记录</h3>${missingHtml()}<p class="muted">从这天起算作连续。</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><input type="date" id="sfFrom" value="${esc((S.settings.streakFill||{}).from||'')}" style="max-width:200px"><button class="btn line" data-act="sfsave">保存</button>${S.settings.streakFill?'<button class="btn line" data-act="sfclear">清除</button>':''}</div>
  </div>
  <div class="stab" data-p="data" ${S.stab==='data'?'':'hidden'}>
  <h3>导入过去的日记</h3>
  <p class="muted">苹果「日记」导出的 ZIP、.txt / .md、JSON 备份、照片。</p>
  <div class="field"><label for="impNb">放进哪个分区</label><select id="impNb">${S.notebooks.map(n=>`<option value="${esc(n.id)}">${esc(n.name)}</option>`).join('')}</select></div>
  <label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" id="impOcr" checked style="width:20px;height:20px"> 照片导入时识别里面的文字</label>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri" data-act="pickimport">选择文件</button><button class="btn line" data-act="paste">粘贴一大段文字</button></div>
  <h3>导出与备份</h3>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn line" data-act="expbook">导出 PDF / Word</button><button class="btn pri" data-act="encbak">下载加密备份（推荐）</button><button class="btn line" data-act="expjson">导出 JSON（不加密）</button><button class="btn line" data-act="expmd">导出 Markdown（不加密）</button><button class="btn line" data-act="jbackups">自动备份（每天）</button>${S.mode==='supa'?'<button class="btn line" data-act="conflicts">冲突的版本</button>':''}<button class="btn line" data-act="autosplit">按标题分区（日记 / 随笔）</button><button class="btn line" data-act="fixdates">按标题日期改时间</button><button class="btn line" data-act="mapimport">导入分区表</button><input type="file" id="mapFile" accept=".json" hidden></div>
  ${caps.sample?`<h3>AI 自动整理</h3><p class="muted">${caps.sample?`AI 自动分区、补心情地点标签。已有的心情和地点不会被覆盖。还有 <b style="color:var(--acc)">${todo}</b> 篇没整理过。`:'这个功能需要在 Claude 里打开这个 App。'}</p>
  ${caps.sample?`<button class="btn pri" data-act="aiorg" ${todo?'':'disabled'}><span style="width:18px;height:18px;display:inline-flex">${IC.spark}</span>整理 ${todo} 篇</button>`:''}`:''}
  </div>
  <div class="stab" data-p="acct" ${S.stab==='acct'?'':'hidden'}>
  <h3>账号</h3><p class="muted">已登录：${esc(S.account?.name||'')}。这个账号的日记、照片都用你的密码加密后才保存，没有密码谁也读不出来。</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn line" data-act="logout">退出登录</button><button class="btn line" data-act="chpw">修改密码</button><button class="btn danger" data-act="delacc">删除账号</button></div>
  <h3>自动锁定</h3><p class="muted">切到别的应用或关掉页面超过这个时间，再回来就要重新输密码。只对这台设备有效，终端和日记共用这个设置。</p>${AutoLock.html()}
  <h3>识别与语音</h3><p class="muted">文字识别：${caps.sample?'用 Claude 识别（手写中文效果最好）':'用开源的 Tesseract.js 在浏览器里识别'}。语音输入：${caps.dict||window.SpeechRecognition||window.webkitSpeechRecognition?'可用':'这个浏览器不支持'}。</p>
  <h3>关于</h3><p class="muted">Lyra 日记 · 开源（MIT 许可）· 内容在你的设备上加密后，才同步到 Lyra 云端。</p>
  <p class="muted" style="margin-top:26px;font-size:13px"><button data-act="changelog" style="background:none;border:0;padding:0;font:inherit;cursor:pointer;color:var(--acc);text-decoration:underline;text-underline-offset:3px">更新日志</button> · 最近更新 ${+CHANGES[0].d.slice(5,7)}月${+CHANGES[0].d.slice(8)}日 · ${esc(CHANGES[0].t)} · 版本 ${buildLabel()}</p>
  <button class="btn line" data-act="forceupd" style="margin-top:8px">检查更新</button>
  </div></section>`;
}
